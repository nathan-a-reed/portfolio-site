// CloudFront Function (JavaScript runtime 2.0) on every viewer request.
// - In environments that require credentials, answers 401 unless the request carries HTTP basic
//   credentials whose SHA-256 matches the hash in the credential store.
// - Redirects www.<domain> to the apex domain.
// - Redirects paths with a trailing slash to the path without it.
// - Maps clean URLs to the built files: `/` to `/index.html`, `/about` to `/about.html`.

function queryString(querystring) {
  var parts = [];
  for (var key in querystring) {
    var entry = querystring[key];
    var values = entry.multiValue ? entry.multiValue : [entry];
    for (var i = 0; i < values.length; i++) {
      parts.push(values[i].value === '' ? key : key + '=' + values[i].value);
    }
  }
  return parts.length > 0 ? '?' + parts.join('&') : '';
}

function redirect(location) {
  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    headers: { location: { value: location } },
  };
}

// Key in the CloudFront KeyValueStore that holds the hex SHA-256 of the base64 `user:secret`.
// The secret is 256 random bits from scripts/set-test-credential.sh, so a fast hash is enough;
// CloudFront Functions offer no slow password hash, and their compute limit rules out stretching.
var credentialKey = 'credential-hash';

function unauthorized() {
  return {
    statusCode: 401,
    statusDescription: 'Unauthorized',
    headers: { 'www-authenticate': { value: 'Basic realm="Test site", charset="UTF-8"' } },
  };
}

function basicToken(request) {
  var header = request.headers.authorization ? request.headers.authorization.value : '';
  var match = /^Basic\s+(\S+)$/i.exec(header);
  return match ? match[1] : '';
}

// Fails closed: a missing credential or an unreadable store denies the request.
async function hasValidCredentials(request) {
  var token = basicToken(request);
  if (!token) {
    return false;
  }
  var expected;
  try {
    expected = await credentialStore.get(credentialKey);
  } catch (error) {
    return false;
  }
  return crypto.createHash('sha256').update(token).digest('hex') === expected;
}

async function handler(event) {
  var request = event.request;
  // `credentialStore` and `crypto` exist only where the stack prepends them, in environments
  // that require credentials.
  if (typeof credentialStore !== 'undefined' && !(await hasValidCredentials(request))) {
    return unauthorized();
  }

  var host = request.headers.host ? request.headers.host.value : '';
  var query = queryString(request.querystring || {});

  if (host.indexOf('www.') === 0) {
    return redirect('https://' + host.slice(4) + request.uri + query);
  }

  var uri = request.uri;
  if (uri.length > 1 && uri.charAt(uri.length - 1) === '/') {
    return redirect(uri.replace(/\/+$/, '') + query);
  }

  if (uri === '/') {
    request.uri = '/index.html';
  } else if (uri.split('/').pop().indexOf('.') === -1) {
    request.uri = uri + '.html';
  }
  return request;
}

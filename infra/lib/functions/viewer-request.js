// CloudFront Function (JavaScript runtime 2.0) on every viewer request.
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

function handler(event) {
  var request = event.request;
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

/**
 * Design system stylesheet entry. Import once from the root layout. Every palette file is
 * included, so a new palette needs no change here.
 */
import './fonts/fonts.css';
import './tokens/scale.css';
import './tokens/color-scheme.css';
import './base/reset.css';
import './base/base.css';
import './base/motion.css';
import './layout/layout.css';

import.meta.glob('./tokens/palettes/*.css', { eager: true });

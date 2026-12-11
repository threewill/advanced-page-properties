const spfxReactProfile = require('@microsoft/eslint-config-spfx/lib/flat-profiles/react');

module.exports = [
  {
    ignores: ['docs/**']
  },
  ...spfxReactProfile
];
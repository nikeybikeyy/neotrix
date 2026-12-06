"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultTheme = void 0;
exports.generateTheme = generateTheme;
var tinycolor2_1 = __importDefault(require("tinycolor2"));
function generateColorVariations(defaultColor) {
    var defaultColorObj = (0, tinycolor2_1.default)(defaultColor);
    var darkColor = defaultColorObj.clone().darken(2);
    var baseLight = (0, tinycolor2_1.default)('#ffffff');
    var lightColor = tinycolor2_1.default
        .mix(baseLight, defaultColorObj.toHex(), 12)
        .toHexString();
    var mediumColor = defaultColorObj.clone().lighten(26);
    return {
        default: defaultColorObj.toHexString(),
        dark: darkColor.toHexString(),
        light: lightColor,
        medium: mediumColor.toHexString(),
    };
}
function generateSelectionColor(defaultColor) {
    var defaultColorObj = (0, tinycolor2_1.default)(defaultColor);
    var lightColor = defaultColorObj.lighten(8);
    return lightColor.toHexString();
}
function generateTheme(_a) {
    var primaryColor = _a.primaryColor, fullLogoUrl = _a.fullLogoUrl, favIconUrl = _a.favIconUrl, logoIconUrl = _a.logoIconUrl, websiteName = _a.websiteName;
    return {
        websiteName: websiteName,
        colors: {
            avatar: '#515151',
            'blue-link': '#1890ff',
            danger: '#f94949',
            primary: generateColorVariations(primaryColor),
            warn: {
                default: '#f78a3b',
                light: '#fff6e4',
                dark: '#cc8805',
            },
            success: {
                default: '#14ae5c',
                light: '#3cad71',
            },
            selection: generateSelectionColor(primaryColor),
        },
        logos: {
            fullLogoUrl: fullLogoUrl,
            favIconUrl: favIconUrl,
            logoIconUrl: logoIconUrl,
        },
    };
}
exports.defaultTheme = generateTheme({
    primaryColor: '#6e41e2',
    websiteName: 'NeoTrix',
    fullLogoUrl: 'https://cdn.NeoTrix.com/brand/full-logo.png',
    favIconUrl: 'https://cdn.NeoTrix.com/brand/favicon.ico',
    logoIconUrl: 'https://cdn.NeoTrix.com/brand/logo.svg',
});

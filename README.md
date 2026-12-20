# RetroTube

RetroTube is a small, remote-control-friendly YouTube client for older smart TVs. It is a static web app that talks to a configurable [Piped-compatible](https://piped.video/) API, keeping the TV-side code dependency-free and light enough for older browsers.

## Features

- Search videos and play them in the TV browser.
- Large, focusable controls that work with arrow keys, Enter, Back, and Media Play/Pause.
- Browse popular videos and keep a local watch history.
- Configurable API instance; the app does not ship with credentials or a hard-coded service dependency.
- Plain HTML, CSS, and ES5-compatible JavaScript. No build step required.

## Run it

Serve the folder from any small web server and open `index.html` on the TV:

```text
python -m http.server 8080
```

Then visit `http://YOUR-COMPUTER-IP:8080/` from the TV. A local file URL may work on some TVs, but HTTP hosting is more reliable.

On first launch, open **Settings** and enter a reachable Piped-compatible API base URL, for example `https://pipedapi.kavin.rocks`. Public instances can change availability; choose an instance you trust and verify its terms before using it.

## Compatibility

RetroTube deliberately avoids frameworks, modules, promises, CSS grid, and newer browser APIs. It is intended for browsers roughly equivalent to 2013-era WebKit/Chromium. Video playback still depends on the TV's supported codecs and the selected backend.

## Privacy and limitations

The app stores only settings and watch history in the TV browser's local storage. Search and video requests go to the API instance configured by the user. This project is an independent client and is not affiliated with YouTube or Google.

## License

MIT — see [LICENSE](LICENSE).

# Happy Grove High School Class of 2008 Reunion Website

A lightweight, static website built with Eleventy (11ty). Designed to host event schedules, updates, committee info, tasks, and a countdown to class of 2008 reunion week.

---

## Project Structure

```
src/             Site pages, templates, data, and styles
  _data/         Shared content and build-time theme configuration
  _includes/     Reusable layouts, components, and scripts
  *.njk          Page templates
  styles.css     Shared site styling
public/          Static assets copied to the build output
.eleventy.js     Eleventy configuration and custom filters
.nvmrc           Node.js version used by local and deployment tools
package.json     Scripts and dependencies
package-lock.json Locked dependency versions
```

The social icons are local SVG assets from [Simple Icons](https://simpleicons.org/). The Facebook and Instagram marks remain trademarks of Meta.

---

## Development

Use the Node.js version specified in `.nvmrc` for local development.

Install dependencies:
```sh
npm install
```

Start the local development server:
```sh
npm start
```

Open the local URL shown in the terminal (usually `http://localhost:8080/`). The server keeps running in that terminal and rebuilds the site as files change.

To preview the site at mobile sizes in Chrome or Edge, open Developer Tools (`F12` or `Ctrl+Shift+I` on Windows/Linux; `Cmd+Option+I` on macOS), then toggle the device toolbar (`Ctrl+Shift+M` or `Cmd+Shift+M` on macOS). Choose a phone preset or select **Responsive** and enter a viewport width, such as `375` or `320` pixels.

Stop the server with `Ctrl+C` in the terminal where it is running.

Build for production:
```sh
npm run build
```

The final static site is generated in the `_site/` directory.

Run the tests with `npm test`. GitHub Actions also runs them on pull requests and pushes to `main`.

### Updates

Add announcements to `src/_data/updates.json`. Each entry has a `date` in `YYYY-MM-DD` format, a `title`, and a plain-text `message`:

```json
{
  "date": "2028-07-01",
  "title": "Reunion update",
  "message": "Share the latest news here."
}
```

The page displays updates newest first. An empty array displays a message that there are no updates yet.

### Giving back projects

Add confirmed projects to `src/_data/projects.json`. Each project has a title, description, estimated cost, ways to help, and an optional image:

```json
{
  "title": "Project title",
  "description": "How the project will support the school.",
  "estimatedCost": null,
  "waysToHelp": ["Contact the reunion team to offer support."],
  "image": null
}
```

Set `estimatedCost` to a display string including the currency (for example, `JMD $100,000`), or `null` when it is not yet known. Use an empty `waysToHelp` array if contribution details are pending. To add an image, put the file in `public/images/` and set `image` to an object such as `{"src": "/images/project.jpg", "alt": "Description of the image"}`. Use meaningful alt text, or an empty string for a decorative image.

### Event times

In `src/_data/events.json`, enter `date` as `YYYY-MM-DD` and `startTime` and `endTime` as 24-hour `HH:MM` strings, or `null` when unknown. All times and date boundaries use Jamaica time (America/Jamaica, UTC-05:00) year-round; daylight saving time is not applied. The countdown begins at midnight on the start date and ends after the final date in Jamaica.

### Theme

The default theme is `forest-green`. To build or preview the site in royal purple, set `SITE_THEME` before starting Eleventy:

```sh
SITE_THEME=royal-purple npm run build
SITE_THEME=royal-purple npm start
```

In PowerShell, use `$env:SITE_THEME = "royal-purple"` before running the npm command. Remove the variable (`Remove-Item Env:SITE_THEME`) to return to the default. Only `forest-green` and `royal-purple` are accepted; an invalid value fails the build. The choice is applied at build time, so changing it requires a rebuild.

---

## Deployment

The generated `_site/` directory can be published to any static hosting provider. To build it, install dependencies with the Node.js version in `.nvmrc`, then run `npm run build`. Node.js is not required to serve the generated files.

The site currently uses root-relative links and asset paths, so it must be hosted at the root of a domain or subdomain (for example, `https://example.com/`). Hosting it under a subdirectory (for example, `https://example.com/reunion/`) requires adjusting those paths. The host must also serve directory `index.html` files for URLs such as `/events/`.

### Cloudflare Pages

To deploy on Cloudflare Pages, use these settings:

Build command: `npm run build`

Build output directory: `_site`

Root directory: `/`

Node.js version: specified in `.nvmrc`

To deploy the royal-purple theme, set `SITE_THEME` to `royal-purple` under **Settings > Variables and Secrets** in Cloudflare Pages and redeploy. Leave it unset for forest green.


Deployment steps:
1. Push this repo to GitHub.
2. In Cloudflare Pages → “Create Project”, connect your GitHub repo.
3. Use the build settings above.
4. Deploy automatically on each push to main.
5. Add your custom domain under “Custom Domains”.
6. Cloudflare will automatically configure DNS + HTTPS.

---

## TODO

- Add a recap page once the event has concluded with cycling images of the event

---

## License

The [MIT License](./LICENSE) applies to the original website code and build configuration authored for this project. Reunion-specific content, contributions from others, third-party assets, and trademarks are not covered by this license and remain subject to their own permissions and terms.


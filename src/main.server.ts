import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';

import { AppComponent } from './app/app.component';
import { config } from './app/app.config.server';

/**
 * Used only at build time. `outputMode: "static"` in angular.json renders every
 * route to its own HTML file, so a crawler or a link preview gets the page's real
 * text, title and description without running any JavaScript. No server ships.
 */
const bootstrap = (context: BootstrapContext) =>
  bootstrapApplication(AppComponent, config, context);

export default bootstrap;

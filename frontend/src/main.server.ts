import { bootstrapApplication, BootstrapContext } from '@angular/platform-browser';
import { AppShellComponent } from './app/layout/app-shell.component';
import { config } from './app/app.config.server';
const bootstrap = (context: BootstrapContext) => bootstrapApplication(AppShellComponent, config, context);
export default bootstrap;

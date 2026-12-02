import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter } from '@angular/router';
import { importProvidersFrom, SecurityContext, APP_INITIALIZER } from '@angular/core';
import { SANITIZE } from 'ngx-markdown';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { providePrimeNG } from 'primeng/config';
import { WhizbangPreset } from './app/themes/whizbang-theme';
import { MarkdownModule } from 'ngx-markdown';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { HttpClientModule } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { ThemeService } from './app/services/theme.service';
import { ThemeConfigService } from './app/services/theme-config.service';
import { ScrollManagementService } from './app/services/scroll-management.service';
import { WebMcpService } from './app/webmcp/webmcp.service';

// Import highlight.js for syntax highlighting
import hljs from 'highlight.js/lib/core';
import csharp from 'highlight.js/lib/languages/csharp';
import typescript from 'highlight.js/lib/languages/typescript';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import sql from 'highlight.js/lib/languages/sql';
import xml from 'highlight.js/lib/languages/xml';

// Register languages with highlight.js
hljs.registerLanguage('csharp', csharp);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('xml', xml);

// Theme initialization function
function initializeTheme(themeConfigService: ThemeConfigService) {
  return () => {
    themeConfigService.initialize();
  };
}

// Scroll management initialization function
function initializeScrollManagement(scrollManagementService: ScrollManagementService) {
  return () => {
    // Service is already initialized by injection, this ensures it's constructed early
    return Promise.resolve();
  };
}

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideAnimationsAsync(),
    providePrimeNG({
            // PrimeNG 22 Community license (free tier). Registered client-side, so it
            // necessarily ships in the browser bundle — this is PrimeNG's designed model,
            // not a secret. Clears the "Invalid PrimeUI License" banner. Renews 2027-07-18.
            license: 'eyJpZCI6IjVjYmRkMGJmLWViOTItNGIyZi05MWM5LTk0NjZkNGE1ODBkOCIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3ODQ0MTA2NzQsImV4cCI6MTgxNTk0NjY3NH0.N_c974qaVzpVFRBP63of_XSexVd27L6JHyHornWvBJ3eMZqq-4L2f7QX38aShDE0-p7LGByEfNXEOGh1p4jODQ',
            theme: {
                preset: WhizbangPreset,
                options: {
                    darkModeSelector: '[data-theme="dark"]',
                    cssLayer: {
                        name: 'primeng',
                        order: 'tailwind-base, primeng, tailwind-utilities'
                    }
                }
            }
    }),
    importProvidersFrom(
      BrowserAnimationsModule,
      HttpClientModule,
      MarkdownModule.forRoot({
        sanitize: { provide: SANITIZE, useValue: SecurityContext.NONE }
      })
    ),
    MessageService,
    // Initialize theme system
    {
      provide: APP_INITIALIZER,
      useFactory: initializeTheme,
      deps: [ThemeConfigService],
      multi: true
    },
    // Initialize scroll management
    {
      provide: APP_INITIALIZER,
      useFactory: initializeScrollManagement,
      deps: [ScrollManagementService],
      multi: true
    },
    // Expose the docs to in-browser agents (WebMCP); a no-op where unsupported.
    // Not awaited: registration must never delay or fail app startup.
    {
      provide: APP_INITIALIZER,
      useFactory: (webMcp: WebMcpService) => () => { void webMcp.register(); },
      deps: [WebMcpService],
      multi: true
    }
  ]
}).catch(err => console.error(err));
console.log("App loaded");

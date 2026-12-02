import { DestroyRef, Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { VersionService } from '../services/version.service';
import {
  SearchIndexDoc,
  VersionedIndexEntry,
  createDocsTools,
  findModelContext,
  registerDocsTools,
} from './docs-tools';

/**
 * Registers the site's WebMCP tools (see docs-tools.ts) once, at startup, so an agent in
 * the reader's browser can search, list, read and open documentation pages.
 *
 * A no-op in browsers without WebMCP. The tools read the selected version when they run,
 * so switching versions or routes needs no re-registration. The indexes load lazily, on
 * the first tool call, so readers who never use an agent pay nothing.
 */
@Injectable({ providedIn: 'root' })
export class WebMcpService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly versions = inject(VersionService);
  private readonly registration = new AbortController();

  private versionedIndex?: Promise<VersionedIndexEntry[]>;
  private searchIndex?: Promise<SearchIndexDoc[]>;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.registration.abort());
  }

  /** Register the tools when the browser supports WebMCP. Never throws. */
  async register(): Promise<void> {
    const ctx = findModelContext(document, navigator);
    if (!ctx) {
      return;
    }
    const tools = createDocsTools({
      origin: window.location.origin,
      currentVersion: () => this.versions.currentVersion(),
      loadVersionedIndex: () => (this.versionedIndex ??= this.cachedGet<VersionedIndexEntry[]>('assets/docs-index-versioned.json', () => (this.versionedIndex = undefined))),
      loadSearchIndex: () => (this.searchIndex ??= this.cachedGet<SearchIndexDoc[]>('assets/search-index.json', () => (this.searchIndex = undefined))),
      fetchText: (path) => firstValueFrom(this.http.get(path, { responseType: 'text' })),
      navigate: (url) => this.router.navigateByUrl(url),
    });
    const count = await registerDocsTools(ctx, tools, this.registration.signal);
    console.info(`WebMCP: registered ${count} of ${tools.length} documentation tools`);
  }

  /** GET once and share; a failed load is forgotten so the next call retries. */
  private cachedGet<T>(path: string, forget: () => void): Promise<T> {
    return firstValueFrom(this.http.get<T>(path)).catch((error) => {
      forget();
      throw new Error(`could not load ${path}: ${error?.message ?? error}`);
    });
  }
}

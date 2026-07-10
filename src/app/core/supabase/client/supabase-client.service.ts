import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SupabaseClientService {
  private _client: SupabaseClient | null = null;

  get isConfigured(): boolean {
    return Boolean(environment.supabase.url && environment.supabase.publishableKey);
  }

  get client(): SupabaseClient {
    if (!this.isConfigured) {
      throw new Error(
        'Supabaseが未設定です。.env (または環境変数) に NG_APP_SUPABASE_URL / NG_APP_SUPABASE_PUBLISHABLE_KEY を設定してください。',
      );
    }
    if (!this._client) {
      this._client = createClient(environment.supabase.url, environment.supabase.publishableKey);
    }
    return this._client;
  }
}

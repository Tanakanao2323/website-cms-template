import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';

export interface SupabaseConnectionResult {
  ok: boolean;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class SupabaseConnectionService {
  async checkConnection(): Promise<SupabaseConnectionResult> {
    const { url, publishableKey } = environment.supabase;

    if (!url || !publishableKey) {
      return {
        ok: false,
        message:
          'Supabase未設定のため接続確認をスキップしました(.envにNG_APP_SUPABASE_URL / NG_APP_SUPABASE_PUBLISHABLE_KEYを設定してください)',
      };
    }

    try {
      // /auth/v1/health is table-independent and always present, and (unlike the bare
      // /rest/v1/ root) genuinely validates the apikey with the sb_publishable_* key format.
      const response = await fetch(`${url}/auth/v1/health`, {
        headers: { apikey: publishableKey, Authorization: `Bearer ${publishableKey}` },
      });

      if (!response.ok) {
        return { ok: false, message: `Supabaseへの接続に失敗しました (status: ${response.status})` };
      }

      return { ok: true, message: 'Supabaseへの接続に成功しました' };
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      return { ok: false, message: `Supabaseへの接続に失敗しました: ${detail}` };
    }
  }
}

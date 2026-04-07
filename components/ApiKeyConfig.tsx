'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';
import { AIProvider } from '@/types';

export function ApiKeyConfig() {
  const { settings, setSettings, clearSettings, uiLang } = useAppStore();
  const [provider, setProvider] = useState<AIProvider>(settings?.provider || 'openai');
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleValidate = async () => {
    if (!apiKey.trim()) { setError(t(uiLang, 'apiKeyInvalid')); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/validate-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, apiKey: apiKey.trim() }),
      });
      const data = await res.json();
      if (data.valid) { setSettings({ provider, apiKey: apiKey.trim(), validated: true }); setApiKey(''); }
      else setError(data.error || (uiLang === 'he' ? 'מפתח API אינו תקין' : 'Invalid API key'));
    } catch { setError(uiLang === 'he' ? 'שגיאת חיבור לשרת' : 'Connection error — please try again'); }
    finally { setLoading(false); }
  };

  if (settings?.validated) {
    return (
      <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
        <div className="w-2 h-2 bg-green-500 rounded-full" />
        <span className="text-sm text-green-800">{t(uiLang, 'connected')}{settings.provider === 'openai' ? 'OpenAI' : 'Anthropic'}</span>
        <Badge variant="outline" className="text-green-700 border-green-300">{settings.provider === 'openai' ? 'GPT-4o' : 'Claude Opus'}</Badge>
        <Button variant="ghost" size="sm" onClick={clearSettings} className="mr-auto text-gray-500">{t(uiLang, 'change')}</Button>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-lg">{t(uiLang, 'apiProviderTitle')}</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>{t(uiLang, 'apiProvider')}</Label>
            <Select value={provider} onValueChange={(v) => setProvider(v as AIProvider)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">OpenAI (GPT-4o)</SelectItem>
                <SelectItem value="anthropic">Anthropic (Claude Opus)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{t(uiLang, 'apiKey')}</Label>
            <Input
              type="password"
              placeholder={provider === 'openai' ? 'sk-...' : 'sk-ant-...'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleValidate()}
              dir="ltr"
            />
          </div>
        </div>
        {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
        <div className="flex items-start gap-3">
          <Button onClick={handleValidate} disabled={loading}>
            {loading ? t(uiLang, 'validating') : t(uiLang, 'validate')}
          </Button>
          <p className="text-xs text-gray-500 mt-2">{t(uiLang, 'apiKeyNote')}</p>
        </div>
      </CardContent>
    </Card>
  );
}

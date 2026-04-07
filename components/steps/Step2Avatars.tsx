'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarStrategy } from '@/types';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';
import { v4 as uuidv4 } from 'uuid';

interface Props {
  avatars: Avatar[];
  onChange: (avatars: Avatar[]) => void;
  strategy: AvatarStrategy;
  onStrategyChange: (s: AvatarStrategy) => void;
  primaryAvatarId?: string;
  onPrimaryChange: (id: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function Step2Avatars({ avatars, onChange, strategy, onStrategyChange, primaryAvatarId, onPrimaryChange, onNext, onBack }: Props) {
  const { uiLang } = useAppStore();
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const dir = uiLang === 'he' ? 'rtl' : 'ltr';

  const addAvatar = () => {
    if (!newName.trim() || !newDesc.trim() || avatars.length >= 3) return;
    const avatar: Avatar = { id: uuidv4(), name: newName.trim(), description: newDesc.trim() };
    const updated = [...avatars, avatar];
    onChange(updated);
    if (!primaryAvatarId) onPrimaryChange(avatar.id);
    setNewName(''); setNewDesc('');
  };

  const removeAvatar = (id: string) => {
    const updated = avatars.filter((a) => a.id !== id);
    onChange(updated);
    if (primaryAvatarId === id && updated.length > 0) onPrimaryChange(updated[0].id);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t(uiLang, 'step2Title')}</CardTitle>
        <p className="text-sm text-gray-500">{t(uiLang, 'step2Subtitle')}</p>
      </CardHeader>
      <CardContent className="space-y-5">
        {avatars.map((a) => (
          <div key={a.id} className={`p-3 border rounded-lg space-y-1 ${primaryAvatarId === a.id ? 'border-blue-400 bg-blue-50' : 'border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <span className="font-medium text-sm">{a.name}</span>
              <div className="flex gap-2">
                {strategy === 'primary' && (
                  <Button variant={primaryAvatarId === a.id ? 'default' : 'outline'} size="sm" onClick={() => onPrimaryChange(a.id)}>
                    {primaryAvatarId === a.id ? t(uiLang, 'primaryMark') : t(uiLang, 'setPrimary')}
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => removeAvatar(a.id)} className="text-red-500">{t(uiLang, 'remove')}</Button>
              </div>
            </div>
            <p className="text-xs text-gray-600">{a.description}</p>
          </div>
        ))}

        {avatars.length < 3 && (
          <div className="space-y-3 border-t pt-4">
            <p className="text-sm font-medium">{t(uiLang, 'addAvatarLabel')} {avatars.length + 1}</p>
            <div className="space-y-2">
              <Label>{t(uiLang, 'avatarNameLabel')}</Label>
              <Input placeholder={t(uiLang, 'avatarNamePlaceholder')} value={newName} onChange={(e) => setNewName(e.target.value)} dir={dir} />
            </div>
            <div className="space-y-2">
              <Label>{t(uiLang, 'avatarDescLabel')}</Label>
              <Textarea placeholder={t(uiLang, 'avatarDescPlaceholder')} value={newDesc} onChange={(e) => setNewDesc(e.target.value)} dir={dir} rows={3} />
            </div>
            <Button variant="outline" onClick={addAvatar} disabled={!newName.trim() || !newDesc.trim()}>
              {t(uiLang, 'addAvatarLabel')}
            </Button>
          </div>
        )}

        {avatars.length >= 1 && (
          <div className="space-y-3 border-t pt-4">
            <Label>{t(uiLang, 'avatarStrategyLabel')}</Label>
            <div className="grid grid-cols-2 gap-3">
              <div
                className={`p-3 border rounded-lg cursor-pointer ${strategy === 'primary' ? 'border-blue-400 bg-blue-50' : 'border-gray-200'}`}
                onClick={() => onStrategyChange('primary')}
              >
                <p className="text-sm font-medium">{t(uiLang, 'primaryAvatar')}</p>
                <p className="text-xs text-gray-500">{t(uiLang, 'primaryAvatarDesc')}</p>
              </div>
              <div
                className={`p-3 border rounded-lg cursor-pointer ${strategy === 'variations' ? 'border-blue-400 bg-blue-50' : 'border-gray-200'}`}
                onClick={() => onStrategyChange('variations')}
              >
                <p className="text-sm font-medium">{t(uiLang, 'variations')}</p>
                <p className="text-xs text-gray-500">{t(uiLang, 'variationsDesc')}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <Button variant="outline" onClick={onBack}>{t(uiLang, 'back')}</Button>
          <Button onClick={onNext} disabled={avatars.length < 1} className="flex-1">
            {t(uiLang, 'nextStep3')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

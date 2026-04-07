'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';
import { Project } from '@/types';

interface Props { onOpen: (project: Project) => void; }

export function ProjectHistory({ onOpen }: Props) {
  const { projects, deleteProject, uiLang } = useAppStore();

  if (projects.length === 0) {
    return <div className="text-center text-gray-400 py-8 text-sm">{t(uiLang, 'noProjects')}</div>;
  }

  return (
    <div className="space-y-3">
      {projects.map((project) => (
        <Card key={project.id} className="cursor-pointer hover:border-blue-300 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1 flex-1" onClick={() => onOpen(project)}>
                <p className="font-medium text-sm">{project.productInput.name}</p>
                <div className="flex gap-2 flex-wrap">
                  {project.tone && <Badge variant="outline" className="text-xs">{project.tone}</Badge>}
                  {project.outputs && <Badge className="text-xs bg-green-100 text-green-800">{t(uiLang, 'hasOutput')}</Badge>}
                </div>
                <p className="text-xs text-gray-400">
                  {new Date(project.updatedAt).toLocaleString(uiLang === 'he' ? 'he-IL' : 'en-US')}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); deleteProject(project.id); }}
                className="text-red-400 hover:text-red-600"
              >
                {t(uiLang, 'delete')}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

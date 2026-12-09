'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Project } from '@/domain/project';
import { seedProjects } from '@/domain/seeds';
import { localRepository } from '@/data/local/project-repository';

export function useProject() {
  const [project, setProject] = useState<Project>(() => seedProjects()[0]);
  const [ready, setReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [historyVersion, setHistoryVersion] = useState(0);

  const past = useRef<Project[]>([]);
  const future = useRef<Project[]>([]);
  const current = useRef<Project>(project);

  const syncHistoryState = useCallback(() => {
    setCanUndo(past.current.length > 0);
    setCanRedo(future.current.length > 0);
    setHistoryVersion(v => v + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    localRepository.initialize().then(async projects => {
      const last = localStorage.getItem('frame-current');
      const found = projects.find(p => p.id === last) ?? projects[0];
      if (!cancelled) {
        if (found) {
          current.current = found;
          setProject(found);
        }
        setReady(true);
      }
    }).catch(() => {
      if (!cancelled) {
        setSaveStatus('error');
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      setSaveStatus('saving');
      localRepository.save(project)
        .then(() => {
          localStorage.setItem('frame-current', project.id);
          setSaveStatus('saved');
        })
        .catch(() => setSaveStatus('error'));
    }, 380);
    return () => clearTimeout(timer);
  }, [project, ready]);

  const checkpoint = useCallback(() => {
    past.current = [...past.current.slice(-49), structuredClone(current.current)];
    future.current = [];
    syncHistoryState();
  }, [syncHistoryState]);

  const apply = useCallback((recipe: (draft: Project) => void, record = true) => {
    if (record) checkpoint();
    const next = structuredClone(current.current);
    recipe(next);
    next.updatedAt = new Date().toISOString();
    current.current = next;
    setProject(next);
  }, [checkpoint]);

  const undo = useCallback(() => {
    const previous = past.current.pop();
    if (previous) {
      future.current.push(current.current);
      current.current = previous;
      setProject(previous);
      syncHistoryState();
    }
  }, [syncHistoryState]);

  const redo = useCallback(() => {
    const next = future.current.pop();
    if (next) {
      past.current.push(current.current);
      current.current = next;
      setProject(next);
      syncHistoryState();
    }
  }, [syncHistoryState]);

  const open = useCallback((next: Project) => {
    past.current = [];
    future.current = [];
    current.current = next;
    setProject(next);
    syncHistoryState();
    localStorage.setItem('frame-current', next.id);
  }, [syncHistoryState]);

  const save = useCallback(async () => {
    setSaveStatus('saving');
    try {
      await localRepository.save(current.current);
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
      throw new Error('Stockage indisponible. Exportez votre projet JSON pour conserver une copie.');
    }
  }, []);

  return {
    project,
    ready,
    saveStatus,
    apply,
    checkpoint,
    undo,
    redo,
    open,
    save,
    canUndo,
    canRedo,
    historyVersion,
  };
}

import { useEffect, useMemo, useState } from 'react';
import { CategoryView } from './components/CategoryView';
import { CommandPalette } from './components/CommandPalette';
import { Frontpage } from './components/Frontpage';
import { Sidebar } from './components/Sidebar';
import { ToolView } from './components/ToolView';
import { usePreferences } from './hooks/usePreferences';
import {
  getCategoryById,
  getToolById,
  getToolsByCategory,
  TOOL_CATEGORIES,
  TOOLS,
  VALID_TOOL_IDS,
} from './tools/registry';
import type { ToolCategoryId } from './types/tools';

type ActiveView =
  | { type: 'frontpage' }
  | { type: 'category'; categoryId: ToolCategoryId }
  | { type: 'tool'; toolId: string };

export function App() {
  const {
    preferences,
    toggleTheme,
    setFrontpageLayout,
    toggleSidebar,
    togglePin,
    movePin,
    reorderPins,
  } = usePreferences(VALID_TOOL_IDS);

  const [activeView, setActiveView] = useState<ActiveView>({ type: 'frontpage' });
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  const toolCountByCategory = useMemo(() => {
    return {
      networking: getToolsByCategory('networking').length,
      sysadmin: getToolsByCategory('sysadmin').length,
      coding: getToolsByCategory('coding').length,
      desktop: getToolsByCategory('desktop').length,
    };
  }, []);

  const pinnedTools = useMemo(() => {
    return preferences.pinnedToolIds
      .map((id) => getToolById(id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
  }, [preferences.pinnedToolIds]);

  // Global keyboard shortcuts: Ctrl/Cmd+K for Command Palette, Esc to return to overview
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandPaletteOpen((open) => !open);
        return;
      }

      if (event.key === 'Escape') {
        if (commandPaletteOpen) {
          setCommandPaletteOpen(false);
          return;
        }
        if (activeView.type !== 'frontpage') {
          setActiveView({ type: 'frontpage' });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, activeView.type]);

  const activeCategory =
    activeView.type === 'category' ? getCategoryById(activeView.categoryId) : undefined;
  const activeTool = activeView.type === 'tool' ? getToolById(activeView.toolId) : undefined;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--sf-bg)] text-[var(--sf-text)]">
      <Sidebar
        collapsed={preferences.sidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        theme={preferences.theme}
        onToggleTheme={toggleTheme}
        categories={TOOL_CATEGORIES}
        pinnedTools={pinnedTools}
        toolCountByCategory={toolCountByCategory}
        activeView={activeView}
        onGoHome={() => setActiveView({ type: 'frontpage' })}
        onSelectCategory={(categoryId) => setActiveView({ type: 'category', categoryId })}
        onSelectTool={(toolId) => setActiveView({ type: 'tool', toolId })}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
      />

      <main className="flex-1 overflow-y-auto px-6 py-6 md:px-8">
        {activeView.type === 'frontpage' && (
          <Frontpage
            layout={preferences.frontpageLayout}
            onChangeLayout={setFrontpageLayout}
            categories={TOOL_CATEGORIES}
            tools={TOOLS}
            pinnedToolIds={preferences.pinnedToolIds}
            onOpenCategory={(categoryId) => setActiveView({ type: 'category', categoryId })}
            onOpenTool={(toolId) => setActiveView({ type: 'tool', toolId })}
            onTogglePin={togglePin}
            onMovePin={movePin}
            onReorderPins={reorderPins}
          />
        )}

        {activeView.type === 'category' && activeCategory && (
          <CategoryView
            category={activeCategory}
            tools={getToolsByCategory(activeCategory.id)}
            pinnedToolIds={preferences.pinnedToolIds}
            onBack={() => setActiveView({ type: 'frontpage' })}
            onOpenTool={(toolId) => setActiveView({ type: 'tool', toolId })}
            onTogglePin={togglePin}
          />
        )}

        {activeView.type === 'tool' && activeTool && (
          <ToolView
            key={activeTool.id}
            tool={activeTool}
            category={getCategoryById(activeTool.category)}
            isPinned={preferences.pinnedToolIds.includes(activeTool.id)}
            onBack={() => setActiveView({ type: 'frontpage' })}
            onSelectCategory={(categoryId) => setActiveView({ type: 'category', categoryId })}
            onTogglePin={togglePin}
          />
        )}
      </main>

      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        tools={TOOLS}
        categories={TOOL_CATEGORIES}
        pinnedToolIds={preferences.pinnedToolIds}
        onSelectTool={(toolId) => setActiveView({ type: 'tool', toolId })}
      />
    </div>
  );
}

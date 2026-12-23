import './realAnimationFrames'
import { ThemeName } from '@/constants/theme'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { definePreview } from '@storybook/react-native-web-vite'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import StoryTheme from './StoryTheme'
import { StoryWorldOverrides, WorldProvider, clearWorldActions, mergeWorld } from './world/world'

const themeItems: { value: ThemeName, title: string }[] = [{ value: 'light', title: 'Light' }, { value: 'dark', title: 'Dark' }]

// A browser window has no notch or home bar
const noInsets = { frame: { x: 0, y: 0, width: 0, height: 0 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  // Each component also gets a docs page with all its stories and props on one page
  tags: ['autodocs'],
  // The theme menu in the toolbar; every story is shown in the chosen one
  globalTypes: {
    theme: { description: 'Theme', toolbar: { icon: 'paintbrush', items: themeItems, dynamicTitle: true } },
  },
  initialGlobals: { theme: 'light' },
  beforeEach: () => {
    clearWorldActions()
  },
  decorators: [
    (Story, { globals, parameters }) => (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider initialMetrics={noInsets}>
          <WorldProvider world={mergeWorld(parameters.world as StoryWorldOverrides | undefined)}>
            <StoryTheme themeName={globals.theme as ThemeName}>
              <Story />
            </StoryTheme>
          </WorldProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    // A story fails its test when it has an accessibility problem, not just a warning in the panel
    a11y: {
      test: 'error',
    },
    // Tests run at 1200 × 900, the desktop layout. A story picks the phone layout with globals: { viewport: { value: 'phone' } }
    viewport: {
      options: {
        phone: { name: 'Phone', styles: { width: '412px', height: '915px' }, type: 'mobile' },
        desktop: { name: 'Desktop', styles: { width: '1200px', height: '900px' }, type: 'desktop' },
      },
    },
  },
})

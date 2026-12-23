import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyFound, storyFoundWithPhotos } from '../../.storybook/world/trips'
import LifeListItem from './LifeListItem'

const meta = { component: LifeListItem, args: { bird: storyFound.get('avocet')!, name: 'Avocet', reserveName: 'Fairburn Ings', onPress: fn() } } satisfies Meta<typeof LifeListItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('Seen at Fairburn Ings, 4 May 2025')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Avocet/ }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const Photographed: Story = {
  args: { bird: storyFoundWithPhotos.get('robin')!, name: 'Robin' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Photographed at Fairburn Ings, 14 December')).toBeVisible()
  },
}

export const HeardDark: Story = { args: { bird: storyFound.get('wren')!, name: 'Wren' }, globals: { theme: 'dark' } }

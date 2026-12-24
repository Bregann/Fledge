import icon from '@/assets/images/icon.png'
import { Image } from 'expo-image'

interface AppIconProps {
  size: number
}

/** Fledge's icon, with the corners a phone's home screen gives it. For decoration beside the name, so screen readers skip it */
export default function AppIcon({ size }: AppIconProps) {
  return <Image source={icon} accessible={false} aria-hidden style={{ width: size, height: size, borderRadius: size * 0.225 }} />
}

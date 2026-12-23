import { Redirect } from 'expo-router';
import { useStore } from '../store';

export default function Index() {
  const { settings } = useStore();
  return <Redirect href={settings.profile.name ? '/today' : '/welcome'} />;
}

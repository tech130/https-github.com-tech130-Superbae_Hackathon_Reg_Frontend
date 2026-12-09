import { MenuOutlined, SearchOutlined } from '@ant-design/icons';
import { Sparkles } from 'lucide-react';

export { MenuOutlined, SearchOutlined };

export function SparklesIcon({ size = 16 }: { size?: number }) {
  return <Sparkles size={size} style={{ display: 'inline-block', verticalAlign: 'middle' }} />;
}

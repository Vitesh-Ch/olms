import { cn } from '@/lib/utils';
import {  Sprout } from 'lucide-react';
import { ReactNode } from 'react';

interface SpinnerProps {
  className?: string;
  size?: 'small' | 'medium' | 'large';
  children?: ReactNode;
}

const Spinner = ({ className, size = 'large', children }: SpinnerProps) => {
  const sizes = {
    small: 'w-4 h-4',
    medium: 'w-6 h-6',
    large: 'w-12 h-12',
  };

  return (
    <div className={cn('flex items-center justify-center', className)}>
      <Sprout className={cn(sizes[size], 'animate-bounce mr-2')} />
      <span className="text-lg">{children}</span>
    </div>
  );
};

export default Spinner;

import React, {useCallback, useState} from 'react';

interface NeumorphicPressableProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  onActivate?: () => void;
  children: React.ReactNode;
}

export const NeumorphicPressable: React.FC<NeumorphicPressableProps> = ({
  onActivate,
  className = '',
  children,
  type = 'button',
  onClick,
  ...rest
}) => {
  const [isPressed, setIsPressed] = useState(false);

  const release = useCallback(() => {
    setIsPressed(false);
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') {
      return;
    }
    setIsPressed(true);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      setIsPressed(true);
    }
  }, []);

  const handleKeyUp = useCallback((e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      setIsPressed(false);
    }
  }, []);

  const handleClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setIsPressed(false);
    onActivate?.();
    onClick?.(e);
  }, [onActivate, onClick]);

  return (
    <button
      type={type}
      data-pressed={isPressed ? 'true' : 'false'}
      onPointerDown={handlePointerDown}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onBlur={release}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onClick={handleClick}
      className={className}
      {...rest}
    >
      {children}
    </button>
  );
};

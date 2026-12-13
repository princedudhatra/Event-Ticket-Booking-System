import { useEffect, useRef, useState } from 'react';
import { ArrowDown01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';

export default function CustomSelect({
  id,
  ariaLabel,
  value,
  onChange,
  options = [],
  placeholder = 'Select option',
  icon,
  className = '',
  roundedFull = false,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative ${open ? 'z-50' : 'z-10'} ${className}`}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`btn-tactile flex min-h-[46px] w-full items-center justify-between gap-2.5 bg-white px-4 py-2.5 text-left text-[15px] font-normal focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 ${
          roundedFull ? 'rounded-full' : 'rounded-xl'
        } ${
          open
            ? 'text-zinc-900 ring-1 ring-zinc-400'
            : 'text-zinc-800 ring-1 ring-zinc-200 hover:ring-zinc-300'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {icon && (
            <HugeiconsIcon
              icon={icon}
              size={17}
              strokeWidth={1.8}
              className="shrink-0 text-zinc-500"
            />
          )}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <span
          className={`shrink-0 text-zinc-400 transition-transform duration-150 ease-[var(--ease-out)] ${
            open ? 'rotate-180 text-zinc-700' : ''
          }`}
        >
          <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={1.8} />
        </span>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={id}
          style={{ transformOrigin: 'top center' }}
          className="popover-menu-enter no-scrollbar absolute top-full right-0 left-0 z-50 mt-2 max-h-64 w-full overflow-auto rounded-2xl bg-white p-1.5 ring-1 ring-black/10 shadow-[0_14px_32px_-8px_rgba(24,24,27,0.14),0_2px_6px_-1px_rgba(24,24,27,0.06)]"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-left text-[15px] font-normal transition-colors duration-100 ${
                    isSelected
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <HugeiconsIcon
                      icon={Tick02Icon}
                      size={15}
                      strokeWidth={2}
                      className="shrink-0 text-zinc-700"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

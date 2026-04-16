import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';

  const SearchableSelect = forwardRef(
  (
    {
      label,
      options = [],
      value,
      onChange = () => {},
      onBlur = () => {},
      placeholder = 'Search and select...',
      error,
      disabled = false,
      required = false,
      multiple = false,
      searchable = true,
      clearable = true,
      loading = false,
      loadingText = 'Loading...',
      noOptionsText = 'No options found',
      className = '',
      id,
      name,
      onSearch,
      renderOption,
      renderValue,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const [dropdownPosition, setDropdownPosition] = useState('bottom');
    const [dropdownStyle, setDropdownStyle] = useState({});

    const selectRef = useRef(null);
    const buttonRef = useRef(null);
    const searchInputRef = useRef(null);
    const optionsRef = useRef(null);

    const selectId =
      id ||
      name ||
      `searchable-select-${Math.random().toString(36).substr(2, 9)}`;

    // Filter options based on search term
    const filteredOptions =
      searchable && searchTerm
        ? options.filter(
            option =>
              option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
              (option.searchText &&
                option.searchText
                  .toLowerCase()
                  .includes(searchTerm.toLowerCase()))
          )
        : options;

    // Get selected option(s) for display
    const getSelectedOptions = () => {
      if (multiple) {
        return Array.isArray(value)
          ? options.filter(opt => value.includes(opt.value))
          : [];
      } else {
        return value ? options.find(opt => opt.value === value) : null;
      }
    };

    const selectedOptions = getSelectedOptions();

    // If parent controls value via name in form, update bound state on change
    useEffect(() => {
      // No-op here, but ensures component re-renders when external value changes
    }, [value]);

    // Get display text
    const getDisplayText = () => {
      if (multiple) {
        if (!selectedOptions.length) return placeholder;
        if (selectedOptions.length === 1) return selectedOptions[0].label;
        return `${selectedOptions.length} items selected`;
      } else {
        if (!selectedOptions) return placeholder;
        // For purchase options, show a compact version
        if (selectedOptions.purchaseData) {
          const p = selectedOptions.purchaseData;
          const formatDate = (dateValue) => {
            if (!dateValue) return '';
            try {
              let date;
              if (Array.isArray(dateValue) && dateValue.length >= 3) {
                const [year, month, day] = dateValue;
                date = new Date(year, month - 1, day);
              } else {
                date = new Date(dateValue);
              }
              if (isNaN(date.getTime())) return '';
              return date.toLocaleDateString('en-IN');
            } catch (error) {
              return '';
            }
          };
          return `#${p.id} - ${formatDate(p.purchaseDate)} - ${p.vendorName || 'Unknown'} (${p.quantity} birds)`;
        }
        return selectedOptions.label;
      }
    };

    // Handle option selection
    const handleOptionSelect = option => {
      console.log('Option selected:', option);
      if (multiple) {
        const currentValue = Array.isArray(value) ? value : [];
        const isSelected = currentValue.includes(option.value);
        const newValue = isSelected
          ? currentValue.filter(v => v !== option.value)
          : [...currentValue, option.value];
        console.log('Multiple selection - new value:', newValue);
        onChange(newValue);
      } else {
        console.log('Single selection - new value:', option.value);
        onChange(option.value);
        setIsOpen(false);
        setSearchTerm('');
      }
      setHighlightedIndex(-1);
    };

    // Handle clear selection
    const handleClear = e => {
      e.stopPropagation();
      onChange(multiple ? [] : '');
      setSearchTerm('');
    };

    // Handle keyboard navigation
    const handleKeyDown = e => {
      if (!isOpen) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
          e.preventDefault();
          setIsOpen(true);
        }
        return;
      }

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setHighlightedIndex(prev =>
            prev < filteredOptions.length - 1 ? prev + 1 : 0
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setHighlightedIndex(prev =>
            prev > 0 ? prev - 1 : filteredOptions.length - 1
          );
          break;
        case 'Enter':
          e.preventDefault();
          if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
            handleOptionSelect(filteredOptions[highlightedIndex]);
          }
          break;
        case 'Escape':
          setIsOpen(false);
          setSearchTerm('');
          setHighlightedIndex(-1);
          break;
        default:
          break;
      }
    };

    // Handle search input change
    const handleSearchChange = e => {
      const term = e.target.value;
      setSearchTerm(term);
      setHighlightedIndex(-1);

      if (onSearch) {
        onSearch(term);
      }
    };

    // Scroll highlighted option into view
    useEffect(() => {
      if (highlightedIndex >= 0 && optionsRef.current) {
        const highlightedElement =
          optionsRef.current.children[highlightedIndex];
        if (highlightedElement) {
          highlightedElement.scrollIntoView({
            block: 'nearest',
            behavior: 'smooth',
          });
        }
      }
    }, [highlightedIndex]);

    // Close dropdown when clicking outside
    useEffect(() => {
      const handleClickOutside = event => {
        const clickedInsideTrigger = selectRef.current && selectRef.current.contains(event.target);
        const dropdownNodes = document.querySelectorAll('[data-dropdown]');
        let clickedInsideDropdown = false;
        dropdownNodes.forEach(node => {
          if (node.contains(event.target)) clickedInsideDropdown = true;
        });

        if (!clickedInsideTrigger && !clickedInsideDropdown) {
          setIsOpen(false);
          setSearchTerm('');
          setHighlightedIndex(-1);
          if (onBlur) onBlur();
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onBlur]);

    // Calculate dropdown position when opening and on scroll/resize
    useEffect(() => {
      if (!isOpen) return;

      const updatePosition = () => {
        const triggerEl = buttonRef.current || (ref && ref.current) || selectRef.current;
        if (!triggerEl) return;
        const rect = triggerEl.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const dropdownHeight = 280; // Reduced height for better fit
        const dropdownWidth = Math.max(rect.width, 400); // Minimum width for readability
        const maxWidth = Math.min(600, viewportWidth - 20); // Responsive max width

        // Calculate available space above and below
        const spaceBelow = viewportHeight - rect.bottom - 10;
        const spaceAbove = rect.top - 10;
        
        let top, actualHeight;
        
        // Decide whether to position above or below
        if (spaceBelow >= dropdownHeight || spaceBelow >= spaceAbove) {
          // Position below
          top = rect.bottom + 4;
          actualHeight = Math.min(dropdownHeight, spaceBelow);
          setDropdownPosition('bottom');
        } else {
          // Position above
          actualHeight = Math.min(dropdownHeight, spaceAbove);
          top = rect.top - actualHeight - 4;
          setDropdownPosition('top');
        }

        // Ensure dropdown doesn't go off-screen horizontally
        let left = rect.left;
        const finalWidth = Math.min(dropdownWidth, maxWidth);
        if (left + finalWidth > viewportWidth) {
          left = Math.max(10, viewportWidth - finalWidth - 10);
        }

        setDropdownStyle({
          position: 'fixed',
          top: `${Math.max(10, top)}px`,
          left: `${left}px`,
          width: `${finalWidth}px`,
          maxHeight: `${actualHeight}px`,
          zIndex: 9999,
        });
      };

      updatePosition();
      window.addEventListener('scroll', updatePosition, true);
      window.addEventListener('resize', updatePosition);
      return () => {
        window.removeEventListener('scroll', updatePosition, true);
        window.removeEventListener('resize', updatePosition);
      };
    }, [isOpen, ref]);

    // Focus search input when dropdown opens and ensure it's visible
    useEffect(() => {
      if (isOpen && searchable && searchInputRef.current) {
        searchInputRef.current.focus();
        // Scroll the trigger element into view if needed
        const triggerEl = buttonRef.current || (ref && ref.current) || selectRef.current;
        if (triggerEl) {
          triggerEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }, [isOpen, searchable, ref]);

    const hasValue = multiple ? selectedOptions.length > 0 : !!selectedOptions;

    // Dropdown content component
  const DropdownContent = () => (
      <div 
        className="bg-white shadow-xl rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm border border-gray-200 dropdown-menu transition-all duration-200 ease-in-out transform"
        style={{
          ...dropdownStyle,
          overflowY: 'auto',
          overflowX: 'hidden',
          opacity: isOpen ? 1 : 0,
          transform: isOpen ? 'translateY(0) scale(1)' : 'translateY(-10px) scale(0.95)',
        }}
        data-dropdown
      >
        {/* Search Input */}
        {searchable && (
          <div className="sticky top-0 bg-white px-3 py-2 border-b border-gray-200 z-10">
            <input
              ref={searchInputRef}
              type="text"
              className="w-full px-3 py-1 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#fdbd0a] focus:border-[#fdbd0a]"
              placeholder="Search options..."
              value={searchTerm}
              onChange={handleSearchChange}
              onKeyDown={handleKeyDown}
            />
          </div>
        )}

        {/* Options */}
        <div ref={optionsRef}>
          {loading ? (
            <div className="px-3 py-2 text-gray-500 text-sm flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
              {loadingText}
            </div>
          ) : filteredOptions.length === 0 ? (
            <div className="px-3 py-2 text-gray-500 text-sm">
              {noOptionsText}
            </div>
          ) : (
            filteredOptions.map((option, index) => {
              const isSelected = multiple
                ? Array.isArray(value) && value.includes(option.value)
                : value === option.value;
              const isHighlighted = index === highlightedIndex;

              return (
                <div
                  key={option.value}
                  className={`
                    cursor-pointer select-none relative px-3 hover:bg-[#fff7e0] border-b border-gray-100 last:border-b-0
                    ${isSelected ? 'bg-[#fff7e0] text-[#601e00]' : 'text-gray-900'}
                    ${isHighlighted ? 'bg-[#fff7e0]' : ''}
                    ${renderOption ? 'py-1' : 'py-1.5'}
                  `}
                  onClick={() => handleOptionSelect(option)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                >
                  <div className="flex items-center">
                    {multiple && (
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}} // Handled by parent onClick
                        className="h-4 w-4 text-[#601e00] focus:ring-[#fdbd0a] border-gray-300 rounded mr-3"
                      />
                    )}

                    <div className="flex-1">
                      {renderOption ? (
                        renderOption(option, {
                          isSelected,
                          isHighlighted,
                        })
                      ) : (
                        <span
                          className={`block truncate ${isSelected ? 'font-medium' : 'font-normal'}`}
                        >
                          {option.label}
                        </span>
                      )}
                    </div>
                  </div>

                  {isSelected && !multiple && (
                    <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-[#601e00]">
                      <svg
                        className="h-5 w-5"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );

    return (
      <div className={`relative dropdown-container ${className}`} ref={selectRef}>
        {label && (
          <label
            htmlFor={selectId}
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}

        <div className="relative">
          <button
            ref={el => {
              buttonRef.current = el;
              if (typeof ref === 'function') ref(el);
              else if (ref && 'current' in ref) ref.current = el;
            }}
            id={selectId}
            name={name}
            type="button"
            className={`
            relative w-full bg-white border rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-0 sm:text-sm transition-colors duration-200
            ${
              error
                ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                : 'border-gray-300 focus:ring-[#fdbd0a] focus:border-[#fdbd0a]'
            }
            ${
              disabled
                ? 'bg-gray-50 text-gray-500 cursor-not-allowed'
                : 'hover:border-gray-400'
            }
          `}
            onClick={() => {
              console.log('SearchableSelect button clicked, disabled:', disabled, 'isOpen:', isOpen);
              if (!disabled) {
                setIsOpen(!isOpen);
              }
            }}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            {...props}
          >
            <span
              className={`block truncate ${!hasValue ? 'text-gray-500' : 'text-gray-900'}`}
            >
              {renderValue ? renderValue(selectedOptions) : getDisplayText()}
            </span>

            <span className="absolute inset-y-0 right-0 flex items-center pr-2">
              {clearable && hasValue && !disabled && (
                <button
                  type="button"
                  className="mr-2 text-gray-400 hover:text-gray-600 focus:outline-none"
                  onClick={handleClear}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}

              <svg
                className={`w-5 h-5 text-gray-400 transform transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </button>

          {error && (
            <div className="absolute inset-y-0 right-10 pr-3 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-red-500"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          )}

          {/* Dropdown - Rendered via Portal with fixed positioning */}
          {isOpen && (
            <>
              {createPortal(
                <div
                  className="bg-white shadow-xl max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm border border-gray-200 dropdown-menu transition-all duration-200 ease-in-out transform"
                  style={{
                    ...dropdownStyle,
                    position: 'fixed',
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    opacity: isOpen ? 1 : 0,
                    transform: isOpen ? 'translateY(0) scale(1)' : 'translateY(-10px) scale(0.95)',
                    zIndex: 9999,
                    overscrollBehavior: 'contain',
                  }}
                  data-dropdown
                  onWheel={e => e.stopPropagation()}
                  onScroll={e => e.stopPropagation()}
                >
                  {searchable && (
                  <div className="sticky top-0 bg-white px-3 py-2 border-b border-gray-200 z-10">
                      <input
                        ref={searchInputRef}
                        type="text"
                      className="w-full px-3 py-1 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#fdbd0a] focus:border-[#fdbd0a]"
                        placeholder="Search options..."
                        value={searchTerm}
                        onChange={handleSearchChange}
                        onKeyDown={handleKeyDown}
                      />
                    </div>
                  )}

                  <div ref={optionsRef}>
                    {loading ? (
                      <div className="px-3 py-2 text-gray-500 text-sm flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                        {loadingText}
                      </div>
                    ) : filteredOptions.length === 0 ? (
                      <div className="px-3 py-2 text-gray-500 text-sm">
                        {noOptionsText}
                      </div>
                    ) : (
                      filteredOptions.map((option, index) => {
                        const isSelected = multiple
                          ? Array.isArray(value) && value.includes(option.value)
                          : value === option.value;
                        const isHighlighted = index === highlightedIndex;

                        return (
                          <div
                            key={option.value}
                            className={`
                              cursor-pointer select-none relative py-1.5 pl-3 pr-9 hover:bg-[#fff7e0]
                              ${isSelected ? 'bg-[#fff7e0] text-[#601e00]' : 'text-gray-900'}
                              ${isHighlighted ? 'bg-[#fff7e0]' : ''}
                            `}
                        onMouseDown={e => { e.stopPropagation(); }}
                        onClick={() => handleOptionSelect(option)}
                            onMouseEnter={() => setHighlightedIndex(index)}
                          >
                            <div className="flex items-center">
                              {multiple && (
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => {}}
                                  className="h-4 w-4 text-[#601e00] focus:ring-[#fdbd0a] border-gray-300 rounded mr-3"
                                />
                              )}

                              <div className="flex-1">
                                {renderOption ? (
                                  renderOption(option, {
                                    isSelected,
                                    isHighlighted,
                                  })
                                ) : (
                                  <span
                                    className={`block truncate ${isSelected ? 'font-medium' : 'font-normal'}`}
                                  >
                                    {option.label}
                                  </span>
                                )}
                              </div>
                            </div>

                            {isSelected && !multiple && (
                              <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-[#601e00]">
                                <svg
                                  className="h-5 w-5"
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 20 20"
                                  fill="currentColor"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </span>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>,
                document.body
              )}
            </>
          )}
        </div>

        {error && (
          <p className="mt-1 text-sm text-red-600" id={`${selectId}-error`}>
            {error}
          </p>
        )}
      </div>
    );
  }
);

SearchableSelect.displayName = 'SearchableSelect';

SearchableSelect.propTypes = {
  label: PropTypes.string,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
        .isRequired,
      label: PropTypes.string.isRequired,
      description: PropTypes.string,
      searchText: PropTypes.string,
    })
  ),
  value: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
    PropTypes.arrayOf(
      PropTypes.oneOfType([PropTypes.string, PropTypes.number])
    ),
  ]),
  onChange: PropTypes.func.isRequired,
  onBlur: PropTypes.func,
  placeholder: PropTypes.string,
  error: PropTypes.string,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  multiple: PropTypes.bool,
  searchable: PropTypes.bool,
  clearable: PropTypes.bool,
  loading: PropTypes.bool,
  loadingText: PropTypes.string,
  noOptionsText: PropTypes.string,
  className: PropTypes.string,
  id: PropTypes.string,
  name: PropTypes.string,
  onSearch: PropTypes.func,
  renderOption: PropTypes.func,
  renderValue: PropTypes.func,
};

export default SearchableSelect;

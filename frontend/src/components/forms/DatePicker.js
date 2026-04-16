import React, { useState, useRef, useEffect, forwardRef, useCallback } from 'react';
import PropTypes from 'prop-types';

const DatePicker = forwardRef(
  (
    {
      label,
      value,
      onChange,
      onBlur,
      error,
      disabled = false,
      required = false,
      placeholder = 'Select date',
      minDate,
      maxDate,
      className = '',
      inputClassName = '',
      id,
      name,
      showTime = false,
      format = 'YYYY-MM-DD',
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState(
      value ? new Date(value) : null
    );
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [inputValue, setInputValue] = useState('');

    const datePickerRef = useRef(null);
    const inputRef = useRef(null);
    const pickerRef = ref || inputRef;

    const dateId =
      id || name || `datepicker-${Math.random().toString(36).substr(2, 9)}`;

    // Format date for display
    const formatDate = useCallback((date) => {
      if (!date) return '';

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      if (showTime) {
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}`;
      }

      return `${year}-${month}-${day}`;
    }, [showTime]);

    // Update input value when value prop changes
    useEffect(() => {
      if (value) {
        const date = new Date(value);
        setSelectedDate(date);
        setInputValue(formatDate(date));
        setCurrentMonth(date);
      } else {
        setSelectedDate(null);
        setInputValue('');
      }
    }, [value, formatDate]);

    // Close picker when clicking outside
    useEffect(() => {
      const handleClickOutside = event => {
        if (
          datePickerRef.current &&
          !datePickerRef.current.contains(event.target)
        ) {
          setIsOpen(false);
          if (onBlur) onBlur();
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () =>
        document.removeEventListener('mousedown', handleClickOutside);
    }, [onBlur]);

    // Generate calendar days
    const generateCalendarDays = () => {
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth();

      const firstDay = new Date(year, month, 1);
      const startDate = new Date(firstDay);
      startDate.setDate(startDate.getDate() - firstDay.getDay());

      const days = [];
      const currentDate = new Date(startDate);

      for (let i = 0; i < 42; i++) {
        days.push(new Date(currentDate));
        currentDate.setDate(currentDate.getDate() + 1);
      }

      return days;
    };

    const handleDateSelect = date => {
      const newDate = new Date(date);

      if (showTime && selectedDate) {
        newDate.setHours(selectedDate.getHours());
        newDate.setMinutes(selectedDate.getMinutes());
      }

      setSelectedDate(newDate);
      setInputValue(formatDate(newDate));

      if (onChange) {
        if (showTime) {
          onChange(newDate.toISOString());
        } else {
          // For date-only picker, return YYYY-MM-DD format to avoid timezone issues
          const year = newDate.getFullYear();
          const month = String(newDate.getMonth() + 1).padStart(2, '0');
          const day = String(newDate.getDate()).padStart(2, '0');
          onChange(`${year}-${month}-${day}`);
        }
      }

      if (!showTime) {
        setIsOpen(false);
      }
    };

    const handleTimeChange = (hours, minutes) => {
      if (selectedDate) {
        const newDate = new Date(selectedDate);
        newDate.setHours(hours);
        newDate.setMinutes(minutes);

        setSelectedDate(newDate);
        setInputValue(formatDate(newDate));

        if (onChange) {
          if (showTime) {
            onChange(newDate.toISOString());
          } else {
            // For date-only picker, return YYYY-MM-DD format to avoid timezone issues
            const year = newDate.getFullYear();
            const month = String(newDate.getMonth() + 1).padStart(2, '0');
            const day = String(newDate.getDate()).padStart(2, '0');
            onChange(`${year}-${month}-${day}`);
          }
        }
      }
    };

    const handleInputChange = event => {
      const inputVal = event.target.value;
      setInputValue(inputVal);

      // Try to parse the input as a date
      const parsedDate = new Date(inputVal);
      if (!isNaN(parsedDate.getTime())) {
        setSelectedDate(parsedDate);
        setCurrentMonth(parsedDate);
        if (onChange) {
          if (showTime) {
            onChange(parsedDate.toISOString());
          } else {
            // For date-only picker, return YYYY-MM-DD format to avoid timezone issues
            const year = parsedDate.getFullYear();
            const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
            const day = String(parsedDate.getDate()).padStart(2, '0');
            onChange(`${year}-${month}-${day}`);
          }
        }
      }
    };

    const isDateDisabled = date => {
      if (minDate && date < new Date(minDate)) return true;
      if (maxDate && date > new Date(maxDate)) return true;
      return false;
    };

    const isToday = date => {
      const today = new Date();
      return date.toDateString() === today.toDateString();
    };

    const isSelected = date => {
      return (
        selectedDate && date.toDateString() === selectedDate.toDateString()
      );
    };

    const isCurrentMonth = date => {
      return date.getMonth() === currentMonth.getMonth();
    };

    const navigateMonth = direction => {
      const newMonth = new Date(currentMonth);
      newMonth.setMonth(newMonth.getMonth() + direction);
      setCurrentMonth(newMonth);
    };

    const monthNames = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const baseInputClasses =
      'block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0 sm:text-sm transition-colors duration-200 text-gray-900';

    const inputStateClasses = error
      ? 'border-red-300 text-red-900 focus:ring-red-500 focus:border-red-500'
      : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500';

    const disabledClasses = disabled
      ? 'bg-gray-50 text-gray-500 cursor-not-allowed'
      : 'bg-white text-gray-900 cursor-pointer';

    const inputClasses = `${baseInputClasses} ${inputStateClasses} ${disabledClasses} ${inputClassName}`;

    return (
      <div className={`relative ${className}`} ref={datePickerRef}>
        {label && (
          <label
            htmlFor={dateId}
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}

        <div className="relative">
          <input
            ref={pickerRef}
            id={dateId}
            name={name}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onFocus={() => !disabled && setIsOpen(true)}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            className={inputClasses}
            {...props}
          />

          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            <button
              type="button"
              className="text-gray-400 hover:text-gray-600 focus:outline-none"
              onClick={() => !disabled && setIsOpen(!isOpen)}
              disabled={disabled}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </button>
          </div>

          {error && (
            <div className="absolute inset-y-0 right-8 pr-3 flex items-center pointer-events-none">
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
        </div>

        {/* Calendar Popup */}
        {isOpen && (
          <div className="absolute z-[9999] mt-2 left-0 bg-white border-2 rounded-xl shadow-2xl" style={{ width: '380px', borderColor: '#601e00' }}>
            <div className="p-4" style={{ backgroundColor: '#fffbf0' }}>
              {/* Month Navigation */}
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  className="p-3 rounded-lg font-bold text-lg border-2 transition-all duration-200"
                  style={{ 
                    backgroundColor: '#fdbd0a', 
                    color: '#601e00', 
                    borderColor: '#601e00',
                    minWidth: '48px',
                    minHeight: '48px'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#e6a809';
                    e.target.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#fdbd0a';
                    e.target.style.transform = 'scale(1)';
                  }}
                  onClick={() => navigateMonth(-1)}
                >
                  &lt;
                </button>

                <h3 className="text-xl font-bold uppercase tracking-wide" style={{ color: '#601e00' }}>
                  {monthNames[currentMonth.getMonth()]}{' '}
                  {currentMonth.getFullYear()}
                </h3>

                <button
                  type="button"
                  className="p-3 rounded-lg font-bold text-lg border-2 transition-all duration-200"
                  style={{ 
                    backgroundColor: '#fdbd0a', 
                    color: '#601e00', 
                    borderColor: '#601e00',
                    minWidth: '48px',
                    minHeight: '48px'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#e6a809';
                    e.target.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#fdbd0a';
                    e.target.style.transform = 'scale(1)';
                  }}
                  onClick={() => navigateMonth(1)}
                >
                  &gt;
                </button>
              </div>

              {/* Single month grid */}
              <div className="grid grid-cols-1 gap-6">
                {/* Helper render function for month */}
                {(() => {
                  const renderMonth = (monthDate) => {
                    const firstDay = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
                    const startDayOfWeek = firstDay.getDay();
                    const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
                    const prevMonthDays = new Date(monthDate.getFullYear(), monthDate.getMonth(), 0).getDate();
                    const cells = [];
                    // previous month placeholders
                    for (let i = startDayOfWeek - 1; i >= 0; i--) {
                      cells.push(new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, prevMonthDays - i));
                    }
                    // current month
                    for (let d = 1; d <= daysInMonth; d++) {
                      cells.push(new Date(monthDate.getFullYear(), monthDate.getMonth(), d));
                    }
                    // next month placeholders to fill 6 weeks (42 cells)
                    while (cells.length < 42) {
                      const last = cells[cells.length - 1];
                      cells.push(new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1));
                    }

                    const isSameMonth = (dt) => dt.getMonth() === monthDate.getMonth() && dt.getFullYear() === monthDate.getFullYear();

                    return (
                      <div>
                        {/* Day Headers */}
                        <div className="grid grid-cols-7 gap-1 mb-2">
                          {dayNames.map(day => (
                            <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                              {day}
                            </div>
                          ))}
                        </div>
                        {/* Days */}
                        <div className="grid grid-cols-7 gap-1">
                          {cells.map((date, idx) => (
                            <button
                              key={idx}
                              type="button"
                              className={`
                                py-2.5 text-sm rounded-md focus:outline-none focus:ring-2 transition-all duration-200
                                ${!isSameMonth(date) ? 'text-gray-300' : 'text-gray-900'}
                                ${isSelected(date) ? 'text-white font-bold' : ''}
                                ${isToday(date) && !isSelected(date) ? 'font-bold border-2' : ''}
                                ${isDateDisabled(date) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                              `}
                              style={{
                                backgroundColor: isSelected(date) ? '#601e00' : (isToday(date) && !isSelected(date) ? '#fdbd0a' : 'transparent'),
                                borderColor: isToday(date) && !isSelected(date) ? '#601e00' : 'transparent',
                                ...(isSelected(date) ? {} : {
                                  ':hover': {
                                    backgroundColor: '#fdbd0a',
                                    color: '#601e00'
                                  }
                                })
                              }}
                              onMouseEnter={(e) => {
                                if (!isSelected(date) && !isDateDisabled(date)) {
                                  e.target.style.backgroundColor = '#fdbd0a';
                                  e.target.style.color = '#601e00';
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (!isSelected(date)) {
                                  if (isToday(date)) {
                                    e.target.style.backgroundColor = '#fdbd0a';
                                    e.target.style.color = '#601e00';
                                  } else {
                                    e.target.style.backgroundColor = 'transparent';
                                    e.target.style.color = isSameMonth(date) ? '#111827' : '#d1d5db';
                                  }
                                }
                              }}
                              onClick={() => !isDateDisabled(date) && handleDateSelect(date)}
                              disabled={isDateDisabled(date)}
                            >
                              {date.getDate()}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  };

                  return renderMonth(currentMonth);
                })()}
              </div>

              {/* Time Picker */}
              {showTime && selectedDate && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium text-gray-700">
                      Time:
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="23"
                      value={selectedDate.getHours()}
                      onChange={e =>
                        handleTimeChange(
                          parseInt(e.target.value),
                          selectedDate.getMinutes()
                        )
                      }
                      className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                    <span>:</span>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={selectedDate.getMinutes()}
                      onChange={e =>
                        handleTimeChange(
                          selectedDate.getHours(),
                          parseInt(e.target.value)
                        )
                      }
                      className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="mt-4 flex justify-end space-x-2">
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium rounded-md border-2 transition-all duration-200"
                  style={{ 
                    color: '#601e00', 
                    borderColor: '#601e00',
                    backgroundColor: 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#601e00';
                    e.target.style.color = '#fdbd0a';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                    e.target.style.color = '#601e00';
                  }}
                  onClick={() => setIsOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium rounded-md border-2 transition-all duration-200"
                  style={{ 
                    backgroundColor: '#fdbd0a', 
                    color: '#601e00', 
                    borderColor: '#601e00'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#e6a809';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#fdbd0a';
                  }}
                  onClick={() => setIsOpen(false)}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {error && (
          <p className="mt-1 text-sm text-red-600" id={`${dateId}-error`}>
            {error}
          </p>
        )}
      </div>
    );
  }
);

DatePicker.displayName = 'DatePicker';

DatePicker.propTypes = {
  label: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  onBlur: PropTypes.func,
  error: PropTypes.string,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  placeholder: PropTypes.string,
  minDate: PropTypes.string,
  maxDate: PropTypes.string,
  className: PropTypes.string,
  inputClassName: PropTypes.string,
  id: PropTypes.string,
  name: PropTypes.string,
  showTime: PropTypes.bool,
  format: PropTypes.string,
};

export default DatePicker;

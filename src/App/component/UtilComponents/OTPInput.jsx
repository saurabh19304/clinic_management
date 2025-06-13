import { useRef, useEffect } from 'react';
import { Input } from 'antd';

const OTPInput = ({
  length = 6,
  value = '',
  onChange,
  onComplete,
  disabled = false,
  autoFocus = true,
  placeholder = '',
  size = 'default', // 'small', 'default', 'large'
  className = '',
  inputClassName = '',
  gap = 8,
  allowAlphanumeric = false,
  ...props
}) => {
  const inputRefs = useRef([]);
  
  // Convert string value to array
  const getArrayValue = () => {
    const arr = new Array(length).fill('');
    if (value) {
      for (let i = 0; i < Math.min(value.length, length); i++) {
        arr[i] = value[i] || '';
      }
    }
    return arr;
  };

  const arrayValue = getArrayValue();

  // Auto-focus first input on mount
  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  // Handle input change
  const handleChange = (inputValue, index) => {
    // Validation based on allowAlphanumeric
    const regex = allowAlphanumeric ? /^[a-zA-Z0-9]?$/ : /^[0-9]?$/;
    if (!regex.test(inputValue)) return;

    const newArray = [...arrayValue];
    newArray[index] = inputValue;
    
    const newValue = newArray.join('');
    onChange?.(newValue);

    // Auto-focus next input
    if (inputValue && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Call onComplete when all fields are filled
    if (newValue.length === length) {
      onComplete?.(newValue);
    }
  };

  // Handle key down events
  const handleKeyDown = (e, index) => {
    // Handle backspace
    if (e.key === 'Backspace') {
      if (!arrayValue[index] && index > 0) {
        // Move to previous input if current is empty
        inputRefs.current[index - 1]?.focus();
      }
    }
    // Handle arrow keys
    else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    else if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
    // Handle Enter key
    else if (e.key === 'Enter') {
      if (value.length === length) {
        onComplete?.(value);
      }
    }
  };

  // Handle paste
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, length);
    
    // Validate pasted data
    const regex = allowAlphanumeric ? /^[a-zA-Z0-9]*$/ : /^[0-9]*$/;
    if (!regex.test(pastedData)) return;

    onChange?.(pastedData);

    // Focus the next empty input or the last input
    const nextIndex = Math.min(pastedData.length, length - 1);
    setTimeout(() => {
      inputRefs.current[nextIndex]?.focus();
    }, 0);

    // Call onComplete if pasted data fills all fields
    if (pastedData.length === length) {
      onComplete?.(pastedData);
    }
  };

  // Get input size styles
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return { width: '32px', height: '32px', fontSize: '14px' };
      case 'large':
        return { width: '56px', height: '56px', fontSize: '20px' };
      default:
        return { width: '40px', height: '40px', fontSize: '16px' };
    }
  };

  const sizeStyles = getSizeStyles();

  return (
    <div 
      className={`otp-input-container ${className}`}
      style={{ 
        display: 'flex', 
        gap: `${gap}px`, 
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {arrayValue.map((digit, index) => (
        <Input
          key={index}
          ref={(el) => (inputRefs.current[index] = el)}
          value={digit}
          onChange={(e) => handleChange(e.target.value, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          disabled={disabled}
          maxLength={1}
          placeholder={placeholder}
          className={`otp-input ${inputClassName}`}
          style={{
            ...sizeStyles,
            textAlign: 'center',
            fontWeight: 'bold',
            borderRadius: '6px',
            ...props.style
          }}
          {...props}
        />
      ))}
    </div>
  );
};

export default OTPInput;
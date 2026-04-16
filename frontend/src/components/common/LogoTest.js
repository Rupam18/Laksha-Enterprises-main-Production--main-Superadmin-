import React from 'react';
import Logo from './Logo';

const LogoTest = () => {
  return (
    <div className="p-4 border-2 border-red-500 bg-yellow-100">
      <h3 className="text-lg font-bold mb-4">Logo Test Component</h3>
      
      <div className="space-y-4">
        <div>
          <p className="text-sm font-medium mb-2">Test 1: Logo with src (should show image or fallback)</p>
          <Logo src="/images/logo-square.png" size="lg" />
        </div>
        
        <div>
          <p className="text-sm font-medium mb-2">Test 2: Logo without src (should show PM fallback)</p>
          <Logo size="lg" />
        </div>
        
        <div>
          <p className="text-sm font-medium mb-2">Test 3: Logo with invalid src (should show PM fallback)</p>
          <Logo src="/invalid-path.png" size="lg" />
        </div>
        
        <div>
          <p className="text-sm font-medium mb-2">Test 4: Simple div test</p>
          <div className="w-12 h-12 bg-[#601e00] rounded-lg flex items-center justify-center text-white font-bold text-xs">
            PM
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogoTest;

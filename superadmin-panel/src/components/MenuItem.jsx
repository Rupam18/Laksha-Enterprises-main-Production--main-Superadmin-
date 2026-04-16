import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MenuItem = ({ item, collapsed }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const Icon = item.icon;
  
  const hasChildren = item.children && item.children.length > 0;
  const isChildActive = hasChildren && item.children.some(child => location.pathname === child.path);
  const isActive = location.pathname === item.path || isChildActive;

  if (collapsed) {
    return (
      <div className="relative group flex justify-center py-3">
        <NavLink
          to={item.path || '#'}
          className={({ isActive }) =>
            `p-2.5 rounded-xl transition-all duration-200 ${
              isActive ? 'bg-amber-500 text-white' : 'text-slate-400 hover:bg-slate-800'
            }`
          }
        >
          <Icon className="w-5 h-5" />
        </NavLink>
        {/* Tooltip */}
        <div className="absolute left-full ml-4 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
          {item.label}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-1">
      {hasChildren ? (
        <>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${
              isActive ? 'bg-amber-500/10 text-amber-500' : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center space-x-3">
              <Icon className={`w-5 h-5 ${isActive ? 'text-amber-500' : 'group-hover:text-amber-400'}`} />
              <span className="font-medium">{item.label}</span>
            </div>
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
          
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden bg-slate-800/20 rounded-xl mt-1 ml-4 border-l border-slate-800/50"
              >
                {item.children.map((child) => {
                  const ChildIcon = child.icon;
                  return (
                    <NavLink
                      key={child.path}
                      to={child.path}
                      className={({ isActive }) =>
                        `flex items-center space-x-3 px-4 py-2.5 my-1 rounded-lg text-sm transition-all duration-200 ${
                          isActive ? 'text-amber-500 font-bold' : 'text-slate-500 hover:text-slate-300'
                        }`
                      }
                    >
                      {ChildIcon && <ChildIcon className="w-3.5 h-3.5" />}
                      <span>{child.label}</span>
                    </NavLink>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      ) : (
        <NavLink
          to={item.path}
          className={({ isActive }) =>
            `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
              isActive ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
            }`
          }
        >
          <Icon className="w-5 h-5" />
          <span className="font-medium">{item.label}</span>
        </NavLink>
      )}
    </div>
  );
};

export default MenuItem;

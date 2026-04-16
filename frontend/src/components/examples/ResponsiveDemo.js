import React, { useState } from 'react';
import {
  useIsMobile,
  useBreakpoint,
  useIsTouchDevice,
  getResponsiveTextClasses,
} from '../../utils/responsive';
import ResponsiveTable from '../common/ResponsiveTable';
import ResponsiveModal, { ConfirmModal } from '../common/ResponsiveModal';
import ResponsiveForm, {
  ResponsiveFormGroup,
  ResponsiveInput,
  ResponsiveSelect,
  ResponsiveButtonGroup,
  ResponsiveSearchForm,
  ResponsiveFilterForm,
} from '../common/ResponsiveForm';
import ResponsiveCard, {
  ResponsiveStatsCard,
  ResponsiveActionCard,
  ResponsiveGrid,
} from '../common/ResponsiveCard';
import {
  ResponsiveBreadcrumb,
  ResponsiveTabNavigation,
} from '../layout/ResponsiveNavigation';
import {
  ResponsivePageHeader,
  ResponsiveContentSection,
} from '../layout/ResponsiveLayout';
import { Button } from '../common';

/**
 * Responsive Design Demo Component
 * Showcases all responsive components and utilities
 */
const ResponsiveDemo = () => {
  const isMobile = useIsMobile();
  const isTouchDevice = useIsTouchDevice();
  const breakpoint = useBreakpoint();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [tableLoading, setTableLoading] = useState(false);

  // Sample data for demonstrations
  const sampleTableData = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      role: 'Admin',
      status: 'Active',
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane@example.com',
      role: 'User',
      status: 'Active',
    },
    {
      id: 3,
      name: 'Bob Johnson',
      email: 'bob@example.com',
      role: 'User',
      status: 'Inactive',
    },
  ];

  const tableColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    {
      key: 'status',
      label: 'Status',
      render: value => (
        <span
          className={`px-2 py-1 text-xs rounded-full ${
            value === 'Active'
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {value}
        </span>
      ),
    },
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Components', path: '/components' },
    { label: 'Responsive Demo', path: '/components/responsive-demo' },
  ];

  const tabItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'components', label: 'Components' },
    { id: 'utilities', label: 'Utilities' },
    { id: 'examples', label: 'Examples' },
  ];

  const handleSearch = searchTerm => {
    console.log('Searching for:', searchTerm);
  };

  const handleFilter = () => {
    console.log('Applying filters');
  };

  const handleTableRefresh = () => {
    setTableLoading(true);
    setTimeout(() => setTableLoading(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Page Header */}
      <ResponsivePageHeader
        title="Responsive Design Demo"
        subtitle="Demonstration of responsive components and mobile optimization"
        breadcrumb={<ResponsiveBreadcrumb items={breadcrumbItems} />}
        actions={
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            Open Modal
          </Button>
        }
      />

      {/* Device Information */}
      <ResponsiveContentSection title="Device Information">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900">Device Type</h4>
            <p className="text-blue-700">{isMobile ? 'Mobile' : 'Desktop'}</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-medium text-green-900">Touch Device</h4>
            <p className="text-green-700">{isTouchDevice ? 'Yes' : 'No'}</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <h4 className="font-medium text-purple-900">Screen Size</h4>
            <p className="text-purple-700">
              {breakpoint.is2Xl
                ? '2XL'
                : breakpoint.isXl
                  ? 'XL'
                  : breakpoint.isLg
                    ? 'LG'
                    : breakpoint.isMd
                      ? 'MD'
                      : 'SM'}
            </p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg">
            <h4 className="font-medium text-orange-900">Viewport</h4>
            <p className="text-orange-700">
              {window.innerWidth}x{window.innerHeight}
            </p>
          </div>
        </div>
      </ResponsiveContentSection>

      {/* Tab Navigation */}
      <ResponsiveTabNavigation
        tabs={tabItems}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Stats Cards */}
          <ResponsiveGrid columns={{ base: 1, md: 2, lg: 4 }}>
            <ResponsiveStatsCard
              title="Total Users"
              value="1,234"
              change="+12%"
              changeType="positive"
              icon={
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                    />
                  </svg>
                </div>
              }
            />
            <ResponsiveStatsCard
              title="Revenue"
              value="$45,678"
              change="+8%"
              changeType="positive"
            />
            <ResponsiveStatsCard
              title="Orders"
              value="892"
              change="-3%"
              changeType="negative"
            />
            <ResponsiveStatsCard
              title="Conversion"
              value="3.2%"
              change="0%"
              changeType="neutral"
            />
          </ResponsiveGrid>

          {/* Action Cards */}
          <ResponsiveGrid columns={{ base: 1, md: 2 }}>
            <ResponsiveActionCard
              title="Quick Setup"
              description="Get started with our platform in just a few minutes"
              actionText="Start Setup"
              onAction={() => console.log('Starting setup')}
              icon={
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
              }
            />
            <ResponsiveActionCard
              title="Import Data"
              description="Import your existing data from CSV or other sources"
              actionText="Import Now"
              onAction={() => console.log('Importing data')}
              icon={
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"
                    />
                  </svg>
                </div>
              }
            />
          </ResponsiveGrid>
        </div>
      )}

      {activeTab === 'components' && (
        <div className="space-y-8">
          {/* Search and Filter */}
          <ResponsiveContentSection title="Search and Filter">
            <div className="space-y-4">
              <ResponsiveSearchForm
                onSearch={handleSearch}
                placeholder="Search users..."
              />

              <ResponsiveFilterForm
                onApply={handleFilter}
                onReset={() => console.log('Reset filters')}
              >
                <ResponsiveFormGroup label="Status">
                  <ResponsiveSelect
                    options={[
                      { value: '', label: 'All Statuses' },
                      { value: 'active', label: 'Active' },
                      { value: 'inactive', label: 'Inactive' },
                    ]}
                  />
                </ResponsiveFormGroup>
                <ResponsiveFormGroup label="Role">
                  <ResponsiveSelect
                    options={[
                      { value: '', label: 'All Roles' },
                      { value: 'admin', label: 'Admin' },
                      { value: 'user', label: 'User' },
                    ]}
                  />
                </ResponsiveFormGroup>
              </ResponsiveFilterForm>
            </div>
          </ResponsiveContentSection>

          {/* Responsive Table */}
          <ResponsiveContentSection
            title="Responsive Table"
            subtitle="Automatically adapts between table and card layout"
          >
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-600">
                  {isMobile ? 'Card layout (mobile)' : 'Table layout (desktop)'}
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleTableRefresh}
                >
                  Refresh
                </Button>
              </div>

              <ResponsiveTable
                columns={tableColumns}
                data={sampleTableData}
                loading={tableLoading}
                onRowClick={row => console.log('Clicked row:', row)}
                emptyMessage="No users found"
              />
            </div>
          </ResponsiveContentSection>

          {/* Form Components */}
          <ResponsiveContentSection title="Form Components">
            <ResponsiveForm layout="grid">
              <ResponsiveFormGroup label="First Name" required>
                <ResponsiveInput placeholder="Enter first name" />
              </ResponsiveFormGroup>

              <ResponsiveFormGroup label="Last Name" required>
                <ResponsiveInput placeholder="Enter last name" />
              </ResponsiveFormGroup>

              <ResponsiveFormGroup label="Email" fullWidth>
                <ResponsiveInput
                  type="email"
                  placeholder="Enter email address"
                />
              </ResponsiveFormGroup>

              <ResponsiveFormGroup label="Country" fullWidth>
                <ResponsiveSelect
                  options={[
                    { value: 'us', label: 'United States' },
                    { value: 'ca', label: 'Canada' },
                    { value: 'uk', label: 'United Kingdom' },
                  ]}
                />
              </ResponsiveFormGroup>

              <ResponsiveButtonGroup
                alignment="right"
                className="col-span-full"
              >
                <Button variant="secondary">Cancel</Button>
                <Button variant="primary">Save</Button>
              </ResponsiveButtonGroup>
            </ResponsiveForm>
          </ResponsiveContentSection>
        </div>
      )}

      {activeTab === 'utilities' && (
        <div className="space-y-8">
          <ResponsiveContentSection title="Responsive Utilities">
            <div className="space-y-6">
              {/* Text Sizing */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">
                  Responsive Text Sizing
                </h4>
                <div className="space-y-2">
                  <p
                    className={getResponsiveTextClasses({
                      base: 'sm',
                      md: 'base',
                      lg: 'lg',
                    })}
                  >
                    This text scales: small → base → large
                  </p>
                  <p
                    className={getResponsiveTextClasses({
                      base: 'base',
                      md: 'lg',
                      lg: 'xl',
                    })}
                  >
                    This text scales: base → large → extra large
                  </p>
                </div>
              </div>

              {/* Responsive Spacing */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">
                  Responsive Spacing
                </h4>
                <div className="bg-blue-50 p-2 md:p-4 lg:p-6 rounded-lg">
                  <p className="text-blue-800">
                    This container has responsive padding: small → medium →
                    large
                  </p>
                </div>
              </div>

              {/* Responsive Grid */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">
                  Responsive Grid
                </h4>
                <ResponsiveGrid columns={{ base: 1, md: 2, lg: 3 }} gap="sm">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={index}
                      className="bg-gray-100 p-4 rounded-lg text-center"
                    >
                      <p className="text-gray-700">Grid Item {index + 1}</p>
                    </div>
                  ))}
                </ResponsiveGrid>
              </div>
            </div>
          </ResponsiveContentSection>
        </div>
      )}

      {activeTab === 'examples' && (
        <div className="space-y-8">
          <ResponsiveContentSection title="Interactive Examples">
            <div className="space-y-6">
              {/* Modal Examples */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">
                  Modal Examples
                </h4>
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="primary"
                    onClick={() => setIsModalOpen(true)}
                  >
                    Open Modal
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => setIsConfirmModalOpen(true)}
                  >
                    Confirm Dialog
                  </Button>
                </div>
              </div>

              {/* Touch Targets */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">
                  Touch-Friendly Targets
                </h4>
                <p className="text-sm text-gray-600 mb-3">
                  Buttons automatically increase in size on touch devices for
                  better usability.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button size="sm">Small Button</Button>
                  <Button size="md">Medium Button</Button>
                  <Button size="lg">Large Button</Button>
                </div>
              </div>

              {/* Responsive Behavior */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">
                  Responsive Behavior
                </h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-700">
                    Current behavior:{' '}
                    {isMobile
                      ? 'Mobile optimized layout with stacked elements and larger touch targets'
                      : 'Desktop layout with horizontal arrangements and compact spacing'}
                  </p>
                </div>
              </div>
            </div>
          </ResponsiveContentSection>
        </div>
      )}

      {/* Modals */}
      <ResponsiveModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Responsive Modal"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setIsModalOpen(false)}>
              Save Changes
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            This modal adapts its layout based on screen size. On mobile
            devices, it appears as a bottom sheet, while on desktop it appears
            as a centered modal.
          </p>

          <ResponsiveForm layout="vertical">
            <ResponsiveFormGroup label="Title">
              <ResponsiveInput placeholder="Enter title" />
            </ResponsiveFormGroup>
            <ResponsiveFormGroup label="Description">
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                rows={3}
                placeholder="Enter description"
              />
            </ResponsiveFormGroup>
          </ResponsiveForm>
        </div>
      </ResponsiveModal>

      <ConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={() => {
          console.log('Confirmed');
          setIsConfirmModalOpen(false);
        }}
        title="Confirm Action"
        message="Are you sure you want to proceed with this action? This cannot be undone."
        confirmText="Yes, Proceed"
        cancelText="Cancel"
      />
    </div>
  );
};

export default ResponsiveDemo;

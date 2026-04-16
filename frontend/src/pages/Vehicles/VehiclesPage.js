import React, { useEffect, useState } from 'react';
import { Card, Button, Input } from '../../components/common';
import { Modal } from '../../components/common';
import vehicleApi from '../../services/api/vehicleApi';

const VehiclesPage = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [filters, setFilters] = useState({ search: '' });
  const [form, setForm] = useState({
    vehicleNumber: '',
    driverName: '',
    driverContact: '',
    vehicleType: '',
    capacity: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const resp = await vehicleApi.getAll();
      const items = Array.isArray(resp.data) ? resp.data : (resp.data ?? []);
      setVehicles(items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async e => {
    e.preventDefault();
    const payload = {
      vehicleNumber: form.vehicleNumber.trim(),
      driverName: form.driverName || undefined,
      driverContact: form.driverContact || undefined,
      vehicleType: form.vehicleType || undefined,
      capacity: form.capacity ? parseFloat(form.capacity) : undefined,
      isActive: true,
    };
    if (editId) {
      await vehicleApi.update(editId, payload);
    } else {
      await vehicleApi.create(payload);
    }
    setIsModalOpen(false);
    setEditId(null);
    setForm({ vehicleNumber: '', driverName: '', driverContact: '', vehicleType: '', capacity: '' });
    await load();
  };

  const onEdit = v => {
    setEditId(v.id);
    setForm({
      vehicleNumber: v.vehicleNumber || '',
      driverName: v.driverName || '',
      driverContact: v.driverContact || '',
      vehicleType: v.vehicleType || '',
      capacity: v.capacity ?? '',
    });
    setIsModalOpen(true);
  };

  // Deletion disabled as per requirement

  return (
    <div className="p-4 text-gray-900">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Vehicles</h1>
        <Button variant="primary" onClick={() => setIsModalOpen(true)}>Add Vehicle</Button>
      </div>
      <Card>
        {/* Filters */}
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input
            placeholder="Search vehicle or driver..."
            value={typeof filters.search === 'string' ? filters.search : ''}
            onChange={val => setFilters(f => ({ ...f, search: (typeof val === 'string') ? val : (val?.target?.value ?? '') }))}
          />
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setFilters({ search: '' })}>Clear</Button>
          </div>
        </div>
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle Number</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Driver</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacity</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {vehicles
                  .filter(v => {
                    const s = String(filters.search ?? '').trim().toLowerCase();
                    const matchSearch = !s ||
                      v.vehicleNumber?.toLowerCase().includes(s) ||
                      v.driverName?.toLowerCase().includes(s) ||
                      v.driverContact?.toLowerCase().includes(s) ||
                      (v.vehicleType || '').toLowerCase().includes(s);
                    return matchSearch;
                  })
                  .map(v => (
                  <tr key={v.id}>
                    <td className="px-6 py-4 whitespace-nowrap">{v.vehicleNumber}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{v.driverName || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{v.driverContact || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{v.vehicleType || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{v.capacity ?? '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => onEdit(v)}>Edit</Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {vehicles.length === 0 && (
                  <tr>
                    <td className="px-6 py-4" colSpan={6}>No vehicles found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {isModalOpen && (
        <Modal isOpen={isModalOpen} title={editId ? 'Edit Vehicle' : 'Add Vehicle'} onClose={() => { setIsModalOpen(false); setEditId(null); }}>
          <form onSubmit={submit} className="space-y-3">
            <Input
              label="Vehicle Number"
              name="vehicleNumber"
              placeholder="e.g., MH12AB1234"
              value={form.vehicleNumber}
              onChange={e => setForm(f => ({ ...f, vehicleNumber: e.target.value }))}
              required
            />
            <Input
              label="Driver Name (optional)"
              name="driverName"
              placeholder="Driver Name"
              value={form.driverName}
              onChange={e => setForm(f => ({ ...f, driverName: e.target.value }))}
            />
            <Input
              label="Driver Contact (optional)"
              name="driverContact"
              placeholder="Driver Contact"
              value={form.driverContact}
              onChange={e => setForm(f => ({ ...f, driverContact: e.target.value }))}
            />
            <Input
              label="Vehicle Type (optional)"
              name="vehicleType"
              placeholder="Vehicle Type"
              value={form.vehicleType}
              onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}
            />
            <Input
              label="Capacity (optional)"
              name="capacity"
              placeholder="Capacity"
              type="number"
              value={form.capacity}
              onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Save</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default VehiclesPage;



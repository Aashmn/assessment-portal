import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Search,
  Plus,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Building2,
  User,
  Mail,
  Phone,
  X,
  Globe,
  Users,
  Calendar,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import {
  INDUSTRIES,
  ORGANIZATION_SIZES,
  TIMEZONES
} from '../data/mockData';
import Layout from '../components/Layout';

import { API_BASE } from '../config/api';

function Clients() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newClient, setNewClient] = useState({
    companyName: '',
    primaryContactName: '',
    primaryContactEmail: '',
    primaryContactPhone: '',
    industry: '',
    organizationSize: '51-200',
    country: 'India',
    timezone: 'Asia/Kolkata'
  });

  // Fetch clients from API
  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/clients`);
      const data = await res.json();
      if (data.success) {
        setClients(data.data);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to fetch clients');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredClients = clients.filter(client => {
    const clientName = client.name || client.companyName || '';
    const contactName = client.primaryContactName || '';
    const matchesSearch = clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contactName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || client.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAddClient = async () => {
    try {
      const res = await fetch(`${API_BASE}/clients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newClient.companyName,
          primaryContactName: newClient.primaryContactName,
          primaryContactEmail: newClient.primaryContactEmail,
          primaryContactPhone: newClient.primaryContactPhone,
          industry: newClient.industry,
          companySize: newClient.organizationSize,
          country: newClient.country,
          timezone: newClient.timezone,
          status: 'active'
        })
      });
      const data = await res.json();
      if (data.success) {
        await fetchClients();
        setShowAddClientModal(false);
        resetForm();
      } else {
        alert(data.error || 'Failed to add client');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to add client');
    }
  };

  const handleEditClient = (client) => {
    setNewClient({
      companyName: client.name || client.companyName || '',
      primaryContactName: client.primaryContactName || '',
      primaryContactEmail: client.primaryContactEmail || '',
      primaryContactPhone: client.primaryContactPhone || '',
      industry: client.industry || '',
      organizationSize: client.companySize || client.organizationSize || '51-200',
      country: client.country || 'India',
      timezone: client.timezone || 'Asia/Kolkata'
    });
    setEditingClient(client);
    setShowAddClientModal(true);
  };

  const handleUpdateClient = async () => {
    try {
      const clientId = editingClient._id || editingClient.id;
      const res = await fetch(`${API_BASE}/clients/${clientId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newClient.companyName,
          primaryContactName: newClient.primaryContactName,
          primaryContactEmail: newClient.primaryContactEmail,
          primaryContactPhone: newClient.primaryContactPhone,
          industry: newClient.industry,
          companySize: newClient.organizationSize,
          country: newClient.country,
          timezone: newClient.timezone
        })
      });
      const data = await res.json();
      if (data.success) {
        await fetchClients();
        setShowAddClientModal(false);
        resetForm();
      } else {
        alert(data.error || 'Failed to update client');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to update client');
    }
  };

  const resetForm = () => {
    setNewClient({
      companyName: '',
      primaryContactName: '',
      primaryContactEmail: '',
      primaryContactPhone: '',
      industry: '',
      organizationSize: '51-200',
      country: 'India',
      timezone: 'Asia/Kolkata'
    });
    setEditingClient(null);
  };

  const handleDeleteClick = (client) => {
    setClientToDelete(client);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!clientToDelete) return;
    try {
      const clientId = clientToDelete._id || clientToDelete.id;
      const res = await fetch(`${API_BASE}/clients/${clientId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        await fetchClients();
        setShowDeleteConfirm(false);
        setClientToDelete(null);
      } else {
        alert(data.error || 'Failed to delete client');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete client');
    }
  };

  return (
    <Layout>
      <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title-large">Clients</h1>
          <p className="page-subtitle">Manage your client organizations and their assessment programs</p>
        </div>
        <motion.button
          className="primary-button"
          onClick={() => setShowAddClientModal(true)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Plus size={20} />
          Add Client
        </motion.button>
      </div>

      <div className="content-card">
        <div className="card-header">
          <div className="filters-row">
            <div className="search-wrapper">
              <Search size={18} className="search-icon" />
              <input
                type="search"
                placeholder="Search clients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">
            <Loader2 size={48} className="animate-spin" />
            <p>Loading clients...</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <XCircle size={48} />
            <p>{error}</p>
            <motion.button
              className="primary-button"
              onClick={fetchClients}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Retry
            </motion.button>
          </div>
        ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Primary Contact</th>
                <th>Candidates</th>
                <th>Workshops</th>
                <th>Industry</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client) => (
                  <motion.tr
                    key={client._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    whileHover={{ backgroundColor: '#f9fafb' }}
                  >
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="avatar-sm">
                          <Building2 size={16} />
                        </div>
                        <div>
                          <div className="font-medium">{client.name}</div>
                          <div className="text-sm text-neutral-500">{client.companySize} employees</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>
                        <div className="font-medium">{client.primaryContactName}</div>
                        <div className="text-sm text-neutral-500">{client.primaryContactEmail}</div>
                      </div>
                    </td>
                    <td>
                      <div className="stat-cell">
                        <Users size={16} />
                        <span className="font-medium">{client.candidateCount || 0}</span>
                      </div>
                    </td>
                    <td>
                      <div className="stat-cell">
                        <Calendar size={16} />
                        <span className="font-medium">{client.workshopCount || 0}</span>
                        {client.activeWorkshops > 0 && (
                          <span className="badge badge-green">{client.activeWorkshops} active</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">{client.industry}</span>
                    </td>
                    <td>
                      <span className={`status-badge status-${client.status === 'active' ? 'green' : 'neutral'}`}>
                        {client.status === 'active' ? (
                          <>
                            <CheckCircle size={14} />
                            Active
                          </>
                        ) : (
                          <>
                            <XCircle size={14} />
                            Archived
                          </>
                        )}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <motion.button
                          className="icon-button"
                          onClick={() => navigate(`/admin/clients/${client._id}`)}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          title="View Details"
                        >
                          <Eye size={18} />
                        </motion.button>
                        <DropdownMenu.Root>
                          <DropdownMenu.Trigger asChild>
                            <motion.button
                              className="icon-button"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <MoreVertical size={18} />
                            </motion.button>
                          </DropdownMenu.Trigger>
                          <DropdownMenu.Portal>
                            <DropdownMenu.Content className="dropdown-content" sideOffset={5}>
                              <DropdownMenu.Item 
                                className="dropdown-item"
                                onClick={() => handleEditClient(client)}
                              >
                                <Edit size={16} />
                                Edit
                              </DropdownMenu.Item>
                              <DropdownMenu.Item
                                className="dropdown-item dropdown-item-danger"
                                onClick={() => handleDeleteClick(client)}
                              >
                                <Trash2 size={16} />
                                Delete
                              </DropdownMenu.Item>
                            </DropdownMenu.Content>
                          </DropdownMenu.Portal>
                        </DropdownMenu.Root>
                      </div>
                    </td>
                  </motion.tr>
                ))}
            </tbody>
          </table>
        </div>
        )}

        {!loading && !error && filteredClients.length === 0 && (
          <div className="empty-state">
            <Building2 size={48} />
            <p>No clients found</p>
          </div>
        )}
      </div>

      <Dialog.Root open={showAddClientModal} onOpenChange={(open) => {
        setShowAddClientModal(open);
        if (!open) resetForm();
      }}>
        <Dialog.Portal>
          <Dialog.Overlay asChild>
            <motion.div
              className="dialog-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          </Dialog.Overlay>
          <Dialog.Content asChild>
            <motion.div
              className="dialog-content"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="dialog-header">
                <Dialog.Title className="dialog-title">{editingClient ? 'Edit Client' : 'Add New Client'}</Dialog.Title>
                <Dialog.Close asChild>
                  <motion.button
                    className="close-button"
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X size={20} />
                  </motion.button>
                </Dialog.Close>
              </div>

              <div className="dialog-body">
                <div className="form-group">
                  <label className="form-label">
                    <Building2 size={16} />
                    Company Name *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter company name"
                    value={newClient.companyName}
                    onChange={(e) => setNewClient({ ...newClient, companyName: e.target.value })}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      <User size={16} />
                      Primary Contact Name *
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Enter contact name"
                      value={newClient.primaryContactName}
                      onChange={(e) => setNewClient({ ...newClient, primaryContactName: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <Mail size={16} />
                      Email *
                    </label>
                    <input
                      type="email"
                      className="form-input"
                      placeholder="contact@company.com"
                      value={newClient.primaryContactEmail}
                      onChange={(e) => setNewClient({ ...newClient, primaryContactEmail: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Phone size={16} />
                    Phone
                  </label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="+91 98765 43210"
                    value={newClient.primaryContactPhone}
                    onChange={(e) => setNewClient({ ...newClient, primaryContactPhone: e.target.value })}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Industry *</label>
                    <select
                      className="form-input"
                      value={newClient.industry}
                      onChange={(e) => setNewClient({ ...newClient, industry: e.target.value })}
                    >
                      <option value="">Select industry...</option>
                      {INDUSTRIES.map(ind => (
                        <option key={ind} value={ind}>{ind}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Organization Size *</label>
                    <select
                      className="form-input"
                      value={newClient.organizationSize}
                      onChange={(e) => setNewClient({ ...newClient, organizationSize: e.target.value })}
                    >
                      {ORGANIZATION_SIZES.map(size => (
                        <option key={size} value={size}>{size} employees</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      <Globe size={16} />
                      Country *
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="India"
                      value={newClient.country}
                      onChange={(e) => setNewClient({ ...newClient, country: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Timezone *</label>
                    <select
                      className="form-input"
                      value={newClient.timezone}
                      onChange={(e) => setNewClient({ ...newClient, timezone: e.target.value })}
                    >
                      {TIMEZONES.map(tz => (
                        <option key={tz} value={tz}>{tz}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="dialog-footer">
                <Dialog.Close asChild>
                  <motion.button
                    className="secondary-button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Cancel
                  </motion.button>
                </Dialog.Close>
                <motion.button
                  className="primary-button"
                  onClick={editingClient ? handleUpdateClient : handleAddClient}
                  disabled={!newClient.companyName || !newClient.primaryContactName || !newClient.primaryContactEmail || !newClient.industry}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {editingClient ? 'Save Changes' : 'Add Client'}
                </motion.button>
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Delete Confirmation Dialog */}
      <Dialog.Root open={showDeleteConfirm} onOpenChange={(open) => {
        setShowDeleteConfirm(open);
        if (!open) setClientToDelete(null);
      }}>
        <Dialog.Portal>
          <Dialog.Overlay asChild>
            <motion.div
              className="dialog-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          </Dialog.Overlay>
          <Dialog.Content asChild>
            <motion.div
              className="dialog-content dialog-content-small"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="dialog-header">
                <Dialog.Title className="dialog-title">Delete Client</Dialog.Title>
                <Dialog.Close asChild>
                  <motion.button
                    className="close-button"
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X size={20} />
                  </motion.button>
                </Dialog.Close>
              </div>

              <div className="dialog-body">
                <div className="delete-warning">
                  <AlertTriangle size={48} className="warning-icon" />
                  <p className="warning-text">
                    Are you sure you want to delete <strong>{clientToDelete?.name || clientToDelete?.companyName}</strong>?
                  </p>
                  <p className="warning-subtext">
                    This will permanently remove the client and all associated data including candidates, workshops, and assessment results. This action cannot be undone.
                  </p>
                </div>
              </div>

              <div className="dialog-footer dialog-footer-equal">
                <Dialog.Close asChild>
                  <motion.button
                    className="secondary-button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Cancel
                  </motion.button>
                </Dialog.Close>
                <motion.button
                  className="danger-button"
                  onClick={handleConfirmDelete}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Trash2 size={16} />
                  Delete Client
                </motion.button>
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      </div>
    </Layout>
  );
}

export default Clients;

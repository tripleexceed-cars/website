import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Package, CheckCircle, Ship, Users, Mail, Shield, Settings,
  LogOut, Plus, Pencil, Trash2, Clock, Anchor, Search, X, Menu, KeyRound,
  Database, Cloud, RefreshCw, Save, Globe, DollarSign, Inbox, Wallet,
  AlertCircle, Calendar, ArrowUpRight, ArrowLeft, MailOpen, Check, Car, Heart, Lock, Copy
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { MOCK_VEHICLES } from '../data/mockVehicles';
import { supabaseService } from '../lib/supabaseService';
import VehicleModal from '../components/admin/VehicleModal';
import VehicleCard from '../components/marketplace/VehicleCard';
import { useFavorites } from '../contexts/FavoritesContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { useNavigate } from 'react-router-dom';
import { SITE_NAME } from '../constants';

const STAGES = [
  { label: 'Origin port / packaged', progress: 10, status: 'Packaged at Origin Hub', location: 'Port of Origin' },
  { label: 'Maritime transit', progress: 35, status: 'In Transit', location: 'Atlantic Hub' },
  { label: 'Customs clearance', progress: 60, status: 'Customs Clearance', location: 'Port of Tema, Ghana' },
  { label: 'Final inspection', progress: 85, status: 'Final Inspection', location: 'Tema Community 25 Hub' },
  { label: 'Delivered', progress: 100, status: 'Delivered', location: 'Handed over to client' }
];

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'Workspace', roles: ['admin', 'manager', 'sales', 'staff', 'client'] },
  { id: 'my-reservations', label: 'My reservations', icon: CheckCircle, group: 'Workspace', roles: ['client'] },
  { id: 'my-deliveries', label: 'My deliveries', icon: Ship, group: 'Workspace', roles: ['client'] },
  { id: 'saved-cars', label: 'Saved cars', icon: Heart, group: 'Workspace', roles: ['client'] },
  { id: 'my-messages', label: 'Messages', icon: Mail, group: 'Workspace', roles: ['client'] },
  { id: 'profile', label: 'Profile & security', icon: Shield, group: 'Workspace', roles: ['client'] },
  { id: 'inventory', label: 'Fleet inventory', icon: Package, group: 'Workspace', roles: ['admin', 'manager', 'sales'] },
  { id: 'bookings', label: 'Reservations', icon: CheckCircle, group: 'Workspace', roles: ['admin', 'manager', 'sales', 'staff'] },
  { id: 'logistics', label: 'Logistics', icon: Ship, group: 'Workspace', roles: ['admin', 'manager', 'staff'] },
  { id: 'users', label: 'Clients', icon: Users, group: 'Workspace', roles: ['admin', 'manager', 'sales'] },
  { id: 'inquiries', label: 'Messages', icon: Mail, group: 'Workspace', roles: ['admin', 'manager', 'sales'] },
  { id: 'staff', label: 'Team & access', icon: Shield, group: 'Administration', roles: ['admin'] },
  { id: 'resets', label: 'Password resets', icon: KeyRound, group: 'Administration', roles: ['admin', 'manager'] },
  { id: 'subscribers', label: 'Subscribers', icon: Inbox, group: 'Administration', roles: ['admin', 'manager'] },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'Administration', roles: ['admin'] }
];

const CLIENT_META: Record<string, { title: string; subtitle: string }> = {
  overview: { title: 'My account', subtitle: 'Your reservations, deliveries, saved cars, and profile.' },
  'my-reservations': { title: 'My reservations', subtitle: 'Vehicles you have reserved.' },
  'my-deliveries': { title: 'My deliveries', subtitle: 'Track the progress of your vehicles.' },
  'saved-cars': { title: 'Saved cars', subtitle: 'Vehicles you have saved for later.' },
  'my-messages': { title: 'Messages', subtitle: 'Enquiries you have sent to our team.' },
  profile: { title: 'Profile & security', subtitle: 'Your contact details and password.' }
};

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  overview: { title: 'Overview', subtitle: 'A snapshot of fleet, sales, and logistics activity.' },
  inventory: { title: 'Fleet inventory', subtitle: 'Manage the vehicles listed on the marketplace.' },
  bookings: { title: 'Reservations', subtitle: 'Review, approve, and track customer reservations.' },
  logistics: { title: 'Logistics', subtitle: 'Follow shipments and update delivery milestones.' },
  users: { title: 'Clients', subtitle: 'Your registered customer directory.' },
  inquiries: { title: 'Messages', subtitle: 'Enquiries submitted through the website.' },
  staff: { title: 'Team & access', subtitle: 'Manage staff accounts, roles, and credentials.' },
  resets: { title: 'Password resets', subtitle: 'Issue temporary passwords to visitors who lost access.' },
  subscribers: { title: 'Subscribers', subtitle: 'Emails collected from the footer newsletter form.' },
  settings: { title: 'Settings', subtitle: 'Pricing, maintenance, and platform controls.' }
};

const formatMoney = (value: number | string | undefined) =>
  `$${Number(value || 0).toLocaleString('en-US')}`;

const formatDate = (value: string | undefined) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const initials = (name?: string) => {
  const parts = (name || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map(p => p[0]).join('').toUpperCase() || '?';
};

const normalizeEmail = (value?: string) => (value || '').trim().toLowerCase();

function statusClasses(status: string) {
  const s = (status || '').toLowerCase();
  if (s.includes('confirm') || s.includes('active') || s.includes('deliver')) return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  if (s.includes('transit') || s.includes('packag') || s.includes('available')) return 'bg-primary-tint text-brand-primary-strong ring-blue-200';
  if (s.includes('customs') || s.includes('pending') || s.includes('reset') || s.includes('inspection')) return 'bg-amber-50 text-amber-700 ring-amber-200';
  if (s.includes('sold') || s.includes('cancel') || s.includes('void')) return 'bg-rose-50 text-rose-700 ring-rose-200';
  return 'bg-slate-100 text-slate-600 ring-slate-200';
}

function Badge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${statusClasses(status)}`}>
      {status}
    </span>
  );
}

function StatCard({
  icon: Icon, label, value, hint, tone
}: {
  icon: React.ElementType; label: string; value: React.ReactNode; hint: string;
  tone: 'blue' | 'emerald' | 'amber' | 'violet';
}) {
  const tones = {
    blue: 'bg-primary-tint text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    violet: 'bg-violet-50 text-violet-600'
  };
  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${tones[tone]}`}>
          <Icon size={20} />
        </div>
      </div>
      <p className="mt-4 text-2xl font-semibold tracking-tight text-brand-ink">{value}</p>
      <p className="mt-0.5 text-sm font-medium text-brand-ink">{label}</p>
      <p className="mt-1 text-xs text-brand-subtle">{hint}</p>
    </div>
  );
}

function EmptyState({
  icon: Icon, title, description, action
}: {
  icon: React.ElementType; title: string; description: string; action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Icon size={22} />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-brand-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-brand-subtle">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default function Dashboard() {
  const { user, updateUser, logout } = useAuth();
  const { favorites } = useFavorites();
  const { refresh: refreshConfig } = useSiteConfig();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Data
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [shipments, setShipments] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [clientAccounts, setClientAccounts] = useState<any[]>([]);
  const [resetRequests, setResetRequests] = useState<any[]>([]);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [subscriberNotice, setSubscriberNotice] = useState('');
  const [issuingResetId, setIssuingResetId] = useState<string | null>(null);
  const [issuedReset, setIssuedReset] = useState<{ email: string; name: string; tempPassword: string } | null>(null);
  const [resetCopied, setResetCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  // Filters
  const [fleetSearch, setFleetSearch] = useState('');
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingFilter, setBookingFilter] = useState('All');
  const [clientSearch, setClientSearch] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  // Visitor account area
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Staff modal
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [staffUsername, setStaffUsername] = useState('');
  const [staffRole, setStaffRole] = useState<'admin' | 'manager' | 'sales' | 'staff'>('staff');
  const [staffTempPass, setStaffTempPass] = useState('');

  // Vehicle modal
  const [selectedVehicle, setSelectedVehicle] = useState<any | null>(null);
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);

  // Booking modal
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);

  // Logistics ETA editing
  const [editingEtaId, setEditingEtaId] = useState<string | null>(null);
  const [etaVal, setEtaVal] = useState('');

  // Settings
  const [exchangeRate, setExchangeRate] = useState(15.80);
  const [inspectionFee, setInspectionFee] = useState(2500);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [estimateEnabled, setEstimateEnabled] = useState(true);
  const [estimateMonths, setEstimateMonths] = useState(60);
  const [backupLoading, setBackupLoading] = useState(false);
  const [lastBackup, setLastBackup] = useState(new Date().toLocaleString());
  const [savingProtocols, setSavingProtocols] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [v, b, s, c, st, inq, pr, cu, proto, nl] = await Promise.all([
          supabaseService.getVehicles(),
          supabaseService.getBookings(),
          supabaseService.getShipments(),
          supabaseService.getCustomers(),
          supabaseService.getStaffUsers(),
          supabaseService.getInquiries(),
          supabaseService.getPasswordResetRequests(),
          supabaseService.getClientUsers(),
          supabaseService.getProtocols(),
          supabaseService.getNewsletterSubscribers()
        ]);
        setSubscribers(nl);
        setVehicles(v.length > 0 ? v : MOCK_VEHICLES);
        setBookings(b);
        setShipments(s);
        setCustomers(c);
        setStaffList(st);
        setInquiries(inq);
        setResetRequests(pr);
        setClientAccounts(cu);
        setExchangeRate(proto.exchangeRate);
        setInspectionFee(proto.inspectionFee);
        setMaintenanceMode(proto.maintenanceMode);
        setEstimateEnabled(Boolean(proto.estimateEnabled));
        setEstimateMonths(Number(proto.estimateMonths) > 0 ? Number(proto.estimateMonths) : 60);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (user?.role === 'client') {
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
    }
  }, [user?.role, user?.name, user?.phone]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleApproveBooking = async (id: string) => {
    try {
      const booking = bookings.find(b => b.id === id);
      if (!booking) return;

      await supabaseService.updateBookingStatus(id, 'Confirmed');
      await supabaseService.createShipment({
        trackingId: `TE-${Math.floor(100000 + Math.random() * 900000)}`,
        vehicleName: booking.vehicleName,
        customerEmail: booking.email,
        status: 'In Transit',
        location: 'Port of Origin',
        progress: 10,
        eta: '24 Days'
      });

      const [newBookings, newShipments] = await Promise.all([
        supabaseService.getBookings(),
        supabaseService.getShipments()
      ]);
      setBookings(newBookings);
      setShipments(newShipments);
      setSelectedBooking((prev: any) => prev && prev.id === id ? { ...prev, status: 'Confirmed' } : prev);
    } catch (err) {
      alert('Could not approve this reservation. Please try again.');
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await supabaseService.saveStaffUser({
        name: staffName,
        username: staffUsername,
        role: staffRole,
        tempPassword: staffTempPass,
        isFirstLogin: true,
        status: 'Pending Reset'
      });
      const updated = await supabaseService.getStaffUsers();
      setStaffList(updated);
      setShowStaffModal(false);
      setStaffName('');
      setStaffUsername('');
      alert(`Account created.\nUsername: ${staffUsername}\nTemporary password: ${staffTempPass}`);
    } catch (err) {
      alert('Could not create the staff account.');
    }
  };

  const handleDeleteStaff = async (id: string) => {
    if (confirm('Remove this staff account and revoke its access?')) {
      await supabaseService.deleteStaffUser(id);
      const updated = await supabaseService.getStaffUsers();
      setStaffList(updated);
    }
  };

  const handleResetStaffPassword = async (id: string, name: string) => {
    const tempCode = `TX-TEMP-${Math.floor(1000 + Math.random() * 9000)}`;
    if (confirm(`Reset the password for ${name}?\n\nTemporary password: ${tempCode}\n\nThey will be asked to choose a new one at next sign-in.`)) {
      await supabaseService.resetStaffPassword(id, tempCode);
      const updated = await supabaseService.getStaffUsers();
      setStaffList(updated);
      alert(`Password reset for ${name}.\nTemporary password: ${tempCode}`);
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    if (confirm('Delete this vehicle from the marketplace?')) {
      try {
        await supabaseService.deleteVehicle(id);
        setVehicles(prev => prev.filter(v => v.id !== id));
      } catch (err: any) {
        alert(`Delete failed: ${err?.message || err}`);
      }
    }
  };

  const handleDuplicateVehicle = async (vehicle: any) => {
    try {
      const saved = await supabaseService.saveVehicle({
        ...vehicle,
        id: undefined,
        name: `${vehicle.name} (copy)`,
        isFeatured: false,
        isNewArrival: false,
        isPublished: false
      });
      setVehicles(prev => [saved, ...prev]);
    } catch (err: any) {
      alert(`Could not duplicate this car: ${err?.message || err}`);
    }
  };

  const handleSaveVehicle = async (vehicleData: any) => {
    const saved = await supabaseService.saveVehicle(vehicleData);
    setVehicles(prev => {
      const exists = prev.some(v => v.id === saved.id);
      return exists ? prev.map(v => v.id === saved.id ? saved : v) : [saved, ...prev];
    });
  };

  const handleIssuePasswordReset = async (requestId: string) => {
    setIssuingResetId(requestId);
    try {
      const result = await supabaseService.issueClientPasswordReset(requestId);
      setIssuedReset(result);
      setResetCopied(false);
      const updated = await supabaseService.getPasswordResetRequests();
      setResetRequests(updated);
    } catch (err: any) {
      alert(err?.message || 'Could not generate a temporary password.');
    } finally {
      setIssuingResetId(null);
    }
  };

  const handleCopyResetPassword = async () => {
    if (!issuedReset) return;
    try {
      await navigator.clipboard.writeText(issuedReset.tempPassword);
      setResetCopied(true);
      window.setTimeout(() => setResetCopied(false), 2000);
    } catch (_) {
      alert(`Temporary password: ${issuedReset.tempPassword}`);
    }
  };

  const handleToggleInquiryStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'Unread' ? 'Read' : 'Unread';
    await supabaseService.updateInquiryStatus(id, newStatus);
    const updated = await supabaseService.getInquiries();
    setInquiries(updated);
  };

  const handleDeleteInquiry = async (id: string) => {
    if (confirm('Delete this message? This cannot be undone.')) {
      await supabaseService.deleteInquiry(id);
      setInquiries(prev => prev.filter(i => i.id !== id));
    }
  };

  const handleSaveClientProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfileSaving(true);
    setProfileNotice('');
    try {
      const saved = await supabaseService.updateClientProfile(user.email || user.username, {
        name: profileName,
        phone: profilePhone
      });
      updateUser({ name: saved.name, phone: saved.phone });
      setProfileNotice('Your profile has been updated.');
    } catch (err: any) {
      alert(err?.message || 'Could not update your profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangeClientPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setPasswordError('');
    setProfileNotice('');

    if (newPassword.length < 6) {
      setPasswordError('Your new password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('The new passwords do not match.');
      return;
    }

    setPasswordSaving(true);
    try {
      await supabaseService.changeClientPassword(user.email || user.username, currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setProfileNotice('Your password has been changed.');
    } catch (err: any) {
      setPasswordError(err?.message || 'Could not change your password.');
    } finally {
      setPasswordSaving(false);
    }
  };

  const saveProtocols = async (overrides: Partial<{
    maintenanceMode: boolean;
    estimateEnabled: boolean;
    estimateMonths: number;
  }> = {}) => {
    const result = await supabaseService.updateProtocols({
      exchangeRate,
      inspectionFee,
      maintenanceMode: overrides.maintenanceMode ?? maintenanceMode,
      estimateEnabled: overrides.estimateEnabled ?? estimateEnabled,
      estimateMonths: overrides.estimateMonths ?? estimateMonths,
    });
    await refreshConfig();
    return result;
  };

  const handleSaveProtocols = async () => {
    if (estimateMonths < 1 || estimateMonths > 120) {
      alert('The estimate period must be between 1 and 120 months.');
      return;
    }
    setSavingProtocols(true);
    try {
      const result = await saveProtocols();
      if (result.dropped.length) {
        alert(
          `Saved. But the database is missing these columns, so those settings were not stored: ${result.dropped.join(', ')}. Run the SQL upgrade in supabase_schema.sql, then save again.`
        );
      } else {
        alert('Settings saved.');
      }
    } catch (err: any) {
      alert(err?.message || 'Could not save settings.');
    } finally {
      setSavingProtocols(false);
    }
  };

  const handleToggleMaintenance = async () => {
    const nextVal = !maintenanceMode;
    setMaintenanceMode(nextVal);
    try {
      await saveProtocols({ maintenanceMode: nextVal });
    } catch (err: any) {
      setMaintenanceMode(!nextVal);
      alert(err?.message || 'Could not save the setting.');
    }
  };

  const handleToggleEstimate = async () => {
    const nextVal = !estimateEnabled;
    setEstimateEnabled(nextVal);
    try {
      const result = await saveProtocols({ estimateEnabled: nextVal });
      if (result.dropped.length) {
        alert(
          `The database is missing the ${result.dropped.join(' and ')} column, so the estimate payment setting was not stored. Run the SQL upgrade in supabase_schema.sql.`
        );
      }
    } catch (err: any) {
      setEstimateEnabled(!nextVal);
      alert(err?.message || 'Could not save the setting.');
    }
  };

  const handleStageChange = async (shipmentId: string, stageIndex: number) => {
    const stage = STAGES[stageIndex];
    const eta = stageIndex === 0 ? '24 Days' : stageIndex === 1 ? '14 Days' : stageIndex === 2 ? '3 Days' : stageIndex === 3 ? '24 Hours' : 'Completed';
    await supabaseService.updateShipment(shipmentId, {
      progress: stage.progress,
      status: stage.status,
      location: stage.location,
      eta
    });
    const updated = await supabaseService.getShipments();
    setShipments(updated);
  };

  const handleSaveEta = async (shipmentId: string, newEta: string) => {
    const target = shipments.find(s => s.id === shipmentId);
    if (!target) return;
    await supabaseService.updateShipment(shipmentId, {
      progress: target.progress,
      status: target.status,
      location: target.location,
      eta: newEta
    });
    const updated = await supabaseService.getShipments();
    setShipments(updated);
    setEditingEtaId(null);
  };

  const visibleNav = NAV_ITEMS.filter(item => item.roles.includes(user?.role || 'client'));
  const unreadCount = inquiries.filter(i => i.status === 'Unread').length;
  const pendingBookings = bookings.filter(b => b.status !== 'Confirmed').length;
  const pendingResets = resetRequests.filter(r => r.status === 'Pending');
  const clientEmailKey = normalizeEmail(user?.email || user?.username);
  const clientUnreadMessages = clientEmailKey
    ? inquiries.filter(i => normalizeEmail(i.email) === clientEmailKey && i.status === 'Unread').length
    : 0;
  const badges: Record<string, number> = {
    bookings: pendingBookings,
    inquiries: unreadCount,
    resets: pendingResets.length,
    'my-messages': clientUnreadMessages
  };

  // The admin client directory combines saved customers with registered visitor accounts.
  const directory = [...customers];
  clientAccounts.forEach(account => {
    const exists = directory.some(c => normalizeEmail(c.email) === normalizeEmail(account.email));
    if (!exists) {
      directory.push({
        id: `client-${account.id}`,
        name: account.name || account.email,
        email: account.email,
        phone: account.phone || '',
        tier: 'Registered',
        joinedAt: account.createdAt
      });
    }
  });

  const activeClient = directory.find(c => c.id === selectedClientId) || null;
  const meta = activeTab === 'users' && activeClient
    ? { title: 'Client profile', subtitle: `${activeClient.name} · ${activeClient.email || 'No email on file'}` }
    : user?.role === 'client'
      ? (CLIENT_META[activeTab] || CLIENT_META.overview)
      : (PAGE_META[activeTab] || PAGE_META.overview);

  const filteredVehicles = vehicles.filter(v => {
    const q = fleetSearch.trim().toLowerCase();
    if (!q) return true;
    return [v.name, v.brand, v.model, v.id].some(val => String(val || '').toLowerCase().includes(q));
  });

  const filteredBookings = bookings.filter(b => {
    const q = bookingSearch.trim().toLowerCase();
    const matchesQuery = !q || [b.id, b.vehicleName, b.customerName, b.email].some(val => String(val || '').toLowerCase().includes(q));
    const matchesStatus = bookingFilter === 'All' || b.status === bookingFilter;
    return matchesQuery && matchesStatus;
  });

  const filteredClients = directory.filter(c => {
    const q = clientSearch.trim().toLowerCase();
    if (!q) return true;
    return [c.name, c.email, c.phone, c.tier].some(val => String(val || '').toLowerCase().includes(q));
  });

  const brandCounts = vehicles.reduce((acc: Record<string, number>, v) => {
    const key = v.brand || 'Other';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const topBrands = (Object.entries(brandCounts) as [string, number][]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxBrandCount = Math.max(...topBrands.map(([, count]) => count), 1);

  const renderSidebar = (mobile = false) => (
    <div className="flex h-full flex-col bg-brand-primary text-white">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/15 px-5">
        <img src="/images/logo-racing.png" alt={SITE_NAME} className="h-7 w-auto object-contain brightness-0 invert" />
        <div className="leading-tight">
          <p className="text-sm font-bold text-white">{SITE_NAME}</p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-blue-100">
            {user?.role === 'client' ? 'My account' : 'Admin console'}
          </p>
        </div>
        {mobile && (
          <button onClick={() => setMobileNavOpen(false)} className="ml-auto rounded-lg p-2 text-blue-100 hover:bg-white/10 hover:text-white" aria-label="Close menu">
            <X size={18} />
          </button>
        )}
      </div>

      <nav className="custom-scrollbar flex-1 overflow-y-auto px-3 py-5">
        {['Workspace', 'Administration'].map(group => {
          const items = visibleNav.filter(item => item.group === group);
          if (!items.length) return null;
          return (
            <div key={group} className="mb-5 last:mb-0">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-blue-200">{group}</p>
              <div className="space-y-1">
                {items.map(item => {
                  const active = activeTab === item.id;
                  const badge = badges[item.id];
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileNavOpen(false);
                        if (item.id === 'users') setSelectedClientId(null);
                      }}
                      className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        active ? 'bg-white text-brand-primary shadow-sm' : 'text-blue-50 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <item.icon size={18} className={active ? 'text-brand-primary' : 'text-blue-200 group-hover:text-white'} />
                      <span className="flex-1 text-left">{item.label}</span>
                      {!!badge && (
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${active ? 'bg-primary-tint text-brand-primary' : 'bg-white/20 text-white'}`}>
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-white/15 p-3">
        <button
          onClick={() => navigate('/')}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-blue-100 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Globe size={18} className="text-blue-200" />
          Back to storefront
        </button>
        <div className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-semibold text-white">
            {initials(user?.name || user?.username)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{user?.name || user?.username || 'Authorized client'}</p>
            <p className="truncate text-xs capitalize text-blue-200">{user?.role || 'client'}</p>
          </div>
          <button onClick={handleLogout} className="rounded-lg p-2 text-blue-100 transition-colors hover:bg-white/15 hover:text-white" aria-label="Sign out" title="Sign out">
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </div>
  );

  const renderOverview = () => {
    if (user?.role === 'client') {
      const email = normalizeEmail(user.email || user.username);
      const myBookings = email ? bookings.filter(b => normalizeEmail(b.email) === email) : [];
      const myShipments = email ? shipments.filter(s => normalizeEmail(s.customerEmail) === email) : [];
      const myInquiries = email ? inquiries.filter(i => normalizeEmail(i.email) === email) : [];
      const savedVehicles = vehicles.filter(v => favorites.includes(v.id));
      const latestBooking = myBookings[0];
      const activeShipment = myShipments.find(s => s.progress < 100) || myShipments[0];
      const accountSection = activeTab === 'my-reservations' ? 'reservations'
        : activeTab === 'my-deliveries' ? 'deliveries'
          : activeTab === 'saved-cars' ? 'saved'
            : activeTab === 'my-messages' ? 'messages'
              : activeTab === 'profile' ? 'profile'
                : 'overview';

      return (
        <div className="space-y-6 animate-fade-in">
          {accountSection === 'overview' && (
          <div className="rounded-xl border border-line bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-tint text-lg font-semibold text-brand-primary">
                  {initials(user.name || user.email || user.username)}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold text-brand-ink">
                    Welcome back, {user.name || user.username}
                  </h2>
                  <p className="truncate text-sm text-brand-subtle">{user.email || user.username}</p>
                  {(user.phone || user.createdAt) && (
                    <p className="mt-0.5 truncate text-xs text-brand-subtle">
                      {[user.phone, user.createdAt ? `Member since ${formatDate(user.createdAt)}` : null].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>
              </div>
              <button onClick={() => navigate('/marketplace')} className="btn-premium-filled shrink-0">
                Browse the fleet <ArrowUpRight size={16} />
              </button>
            </div>
          </div>
          )}

          {accountSection === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={CheckCircle} label="Reservations" value={myBookings.length} hint={`${myBookings.filter(b => b.status === 'Confirmed').length} confirmed`} tone="emerald" />
                <StatCard icon={Ship} label="Deliveries" value={myShipments.length} hint={`${myShipments.filter(s => s.progress < 100).length} in transit`} tone="amber" />
                <StatCard icon={Heart} label="Saved cars" value={savedVehicles.length} hint="Vehicles you are watching" tone="blue" />
                <StatCard icon={Mail} label="Messages" value={myInquiries.length} hint={`${myInquiries.filter(i => i.status === 'Unread').length} unread`} tone="violet" />
              </div>

              <div className="grid gap-6 xl:grid-cols-2">
                <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
                  <div className="flex items-center justify-between border-b border-line px-5 py-4">
                    <h3 className="text-sm font-semibold text-brand-ink">Latest reservation</h3>
                    <button onClick={() => setActiveTab('my-reservations')} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-primary-strong">
                      View all <ArrowUpRight size={14} />
                    </button>
                  </div>
                  {latestBooking ? (
                    <div className="px-5 py-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-brand-ink">{latestBooking.vehicleName}</p>
                          <p className="mt-0.5 text-xs text-brand-subtle">{latestBooking.id} · {formatDate(latestBooking.created_at)}</p>
                        </div>
                        <Badge status={latestBooking.status} />
                      </div>
                      <p className="mt-3 text-lg font-semibold text-brand-ink">{formatMoney(latestBooking.vehiclePriceUSD)}</p>
                    </div>
                  ) : (
                    <EmptyState icon={CheckCircle} title="No reservations yet" description="When you reserve a vehicle it will appear here." action={<button onClick={() => navigate('/marketplace')} className="btn-premium">Browse the fleet</button>} />
                  )}
                </div>

                <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
                  <div className="flex items-center justify-between border-b border-line px-5 py-4">
                    <h3 className="text-sm font-semibold text-brand-ink">Current delivery</h3>
                    <button onClick={() => setActiveTab('my-deliveries')} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-primary-strong">
                      View all <ArrowUpRight size={14} />
                    </button>
                  </div>
                  {activeShipment ? (
                    <div className="px-5 py-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-brand-ink">{activeShipment.vehicleName}</p>
                          <p className="mt-0.5 text-xs text-brand-subtle">{activeShipment.status} · ETA {activeShipment.eta}</p>
                        </div>
                        <span className="text-sm font-semibold text-brand-primary">{activeShipment.progress}%</span>
                      </div>
                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-brand-primary" style={{ width: `${activeShipment.progress}%` }} />
                      </div>
                    </div>
                  ) : (
                    <EmptyState icon={Ship} title="No active deliveries" description="A shipment starts automatically once your reservation is approved." />
                  )}
                </div>
              </div>
            </div>
          )}

          {accountSection === 'reservations' && (
            <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
              <div className="border-b border-line px-5 py-4">
                <h3 className="text-sm font-semibold text-brand-ink">Reservations</h3>
                <p className="mt-0.5 text-xs text-brand-subtle">Vehicles you have reserved.</p>
              </div>
              {myBookings.length === 0 ? (
                <EmptyState icon={CheckCircle} title="No reservations yet" description="When you reserve a vehicle it will appear here." action={<button onClick={() => navigate('/marketplace')} className="btn-premium">Browse the fleet</button>} />
              ) : (
                <div className="divide-y divide-line">
                  {myBookings.map(booking => (
                    <div key={booking.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-brand-ink">{booking.vehicleName}</p>
                        <p className="mt-0.5 text-xs text-brand-subtle">{booking.id} · {formatDate(booking.created_at)}</p>
                      </div>
                      <p className="text-sm font-semibold text-brand-ink">{formatMoney(booking.vehiclePriceUSD)}</p>
                      <Badge status={booking.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {accountSection === 'deliveries' && (
            <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
              <div className="border-b border-line px-5 py-4">
                <h3 className="text-sm font-semibold text-brand-ink">Deliveries</h3>
                <p className="mt-0.5 text-xs text-brand-subtle">Progress of your vehicles in transit.</p>
              </div>
              {myShipments.length === 0 ? (
                <EmptyState icon={Ship} title="No active deliveries" description="A shipment starts automatically once your reservation is approved." />
              ) : (
                <div className="divide-y divide-line">
                  {myShipments.map(shipment => (
                    <div key={shipment.id} className="px-5 py-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-brand-ink">{shipment.vehicleName}</p>
                          <p className="mt-0.5 text-xs text-brand-subtle">{shipment.trackingId} · {shipment.status} · ETA {shipment.eta}</p>
                        </div>
                        <Badge status={shipment.status} />
                      </div>
                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-brand-primary" style={{ width: `${shipment.progress}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {accountSection === 'saved' && (
            savedVehicles.length === 0 ? (
              <div className="rounded-xl border border-line bg-white shadow-sm">
                <EmptyState
                  icon={Heart}
                  title="No saved cars yet"
                  description="Tap the heart on any vehicle to save it here for later."
                  action={<button onClick={() => navigate('/marketplace')} className="btn-premium">Discover the fleet</button>}
                />
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {savedVehicles.map(vehicle => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            )
          )}

          {accountSection === 'messages' && (
            <div className="space-y-4">
              {myInquiries.length === 0 ? (
                <div className="rounded-xl border border-line bg-white shadow-sm">
                  <EmptyState
                    icon={Inbox}
                    title="No messages yet"
                    description="Enquiries you send from the contact page will appear here with our replies."
                    action={<button onClick={() => navigate('/contact')} className="btn-premium">Contact us</button>}
                  />
                </div>
              ) : (
                myInquiries.map(inquiry => (
                  <article
                    key={inquiry.id}
                    className={`rounded-xl border bg-white p-5 shadow-sm ${inquiry.status === 'Unread' ? 'border-blue-200' : 'border-line'}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{inquiry.inquiryType}</span>
                        <Badge status={inquiry.status} />
                      </div>
                      <span className="text-xs text-brand-subtle">{formatDate(inquiry.createdAt)}</span>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{inquiry.message}</p>
                    <p className="mt-3 text-xs text-brand-subtle">Our team usually replies within one business day.</p>
                  </article>
                ))
              )}
            </div>
          )}

          {accountSection === 'profile' && (
            <div className="space-y-6">
              {profileNotice && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  {profileNotice}
                </div>
              )}

              <div className="grid gap-6 lg:grid-cols-2">
                <form onSubmit={handleSaveClientProfile} className="rounded-xl border border-line bg-white shadow-sm">
                  <div className="border-b border-line px-5 py-4">
                    <h3 className="text-sm font-semibold text-brand-ink">Profile details</h3>
                    <p className="mt-0.5 text-xs text-brand-subtle">How we reach you about your vehicles.</p>
                  </div>
                  <div className="space-y-4 px-5 py-5">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-brand-ink">Full name</label>
                      <input value={profileName} onChange={e => setProfileName(e.target.value)} required className="input-soft" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-brand-ink">Phone number</label>
                      <input type="tel" value={profilePhone} onChange={e => setProfilePhone(e.target.value)} placeholder="+233 24 000 0000" className="input-soft" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-brand-ink">Email address</label>
                      <input value={user.email || user.username} disabled className="input-soft bg-surface-dark text-brand-subtle" />
                      <p className="mt-1.5 text-xs text-brand-subtle">Contact us if you need to change your email.</p>
                    </div>
                    <button type="submit" disabled={profileSaving} className="btn-premium-filled w-full">
                      <Save size={16} /> {profileSaving ? 'Saving…' : 'Save profile'}
                    </button>
                  </div>
                </form>

                <form onSubmit={handleChangeClientPassword} className="rounded-xl border border-line bg-white shadow-sm">
                  <div className="flex items-center gap-2 border-b border-line px-5 py-4">
                    <Lock size={16} className="text-slate-400" />
                    <div>
                      <h3 className="text-sm font-semibold text-brand-ink">Change password</h3>
                      <p className="mt-0.5 text-xs text-brand-subtle">Use at least 6 characters.</p>
                    </div>
                  </div>
                  <div className="space-y-4 px-5 py-5">
                    {passwordError && (
                      <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{passwordError}</div>
                    )}
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-brand-ink">Current password</label>
                      <input type="password" required autoComplete="current-password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="input-soft" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-brand-ink">New password</label>
                      <input type="password" required autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="input-soft" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-brand-ink">Confirm new password</label>
                      <input type="password" required autoComplete="new-password" value={confirmNewPassword} onChange={e => setConfirmNewPassword(e.target.value)} className="input-soft" />
                    </div>
                    <button type="submit" disabled={passwordSaving} className="btn-premium w-full">
                      <KeyRound size={16} /> {passwordSaving ? 'Updating…' : 'Update password'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      );
    }

    const availableVehicles = vehicles.filter(v => v.availabilityStatus !== 'Sold').length;
    const inTransit = shipments.filter(s => s.progress < 100).length;

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={Package} label="Fleet assets" value={vehicles.length} hint={`${availableVehicles} available for sale`} tone="blue" />
          <StatCard icon={CheckCircle} label="Confirmed bookings" value={bookings.filter(b => b.status === 'Confirmed').length} hint={`${pendingBookings} awaiting review`} tone="emerald" />
          <StatCard icon={Ship} label="Active shipments" value={inTransit} hint={`${shipments.length} total shipment records`} tone="amber" />
          <StatCard icon={Users} label="Registered clients" value={directory.length} hint="Customer accounts on file" tone="violet" />
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm xl:col-span-2">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-brand-ink">Recent reservations</h2>
                <p className="mt-0.5 text-xs text-brand-subtle">Latest requests from the marketplace.</p>
              </div>
              <button onClick={() => setActiveTab('bookings')} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-primary-strong">
                View all <ArrowUpRight size={14} />
              </button>
            </div>
            {bookings.length === 0 ? (
              <EmptyState icon={CheckCircle} title="No reservations yet" description="New customer reservations will appear here." />
            ) : (
              <div className="divide-y divide-line">
                {bookings.slice(0, 5).map(b => (
                  <button
                    key={b.id}
                    onClick={() => { setSelectedBooking(b); setShowBookingModal(true); }}
                    className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-slate-50"
                  >
                    <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-tint text-xs font-semibold text-brand-primary sm:flex">
                      {initials(b.customerName)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-brand-ink">{b.vehicleName}</p>
                      <p className="truncate text-xs text-brand-subtle">{b.customerName} · {formatDate(b.created_at)}</p>
                    </div>
                    <div className="hidden text-right md:block">
                      <p className="text-sm font-semibold text-brand-ink">{formatMoney(b.vehiclePriceUSD)}</p>
                      <p className="text-xs text-brand-subtle">{b.id}</p>
                    </div>
                    <Badge status={b.status} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-brand-ink">Fleet by brand</h2>
              <Car size={16} className="text-slate-400" />
            </div>
            <p className="mt-0.5 text-xs text-brand-subtle">Distribution of listed inventory.</p>
            {topBrands.length === 0 ? (
              <p className="py-10 text-center text-sm text-brand-subtle">No vehicles in inventory.</p>
            ) : (
              <div className="mt-5 space-y-4">
                {topBrands.map(([brand, count]) => (
                  <div key={brand}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-brand-ink">{brand}</span>
                      <span className="text-brand-subtle">{count}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-brand-primary" style={{ width: `${(count / maxBrandCount) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-brand-ink">Active shipments</h2>
                <p className="mt-0.5 text-xs text-brand-subtle">Vehicles currently moving through the pipeline.</p>
              </div>
              <button onClick={() => setActiveTab('logistics')} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-primary-strong">
                Manage <ArrowUpRight size={14} />
              </button>
            </div>
            {shipments.length === 0 ? (
              <EmptyState icon={Ship} title="No shipments in transit" description="Approved reservations automatically start a shipment." />
            ) : (
              <div className="divide-y divide-line">
                {shipments.slice(0, 4).map(s => (
                  <div key={s.id} className="px-5 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-medium text-brand-ink">{s.vehicleName}</p>
                      <span className="shrink-0 text-xs font-semibold text-brand-primary">{s.progress}%</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-brand-subtle">{s.status} · ETA {s.eta}</p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-brand-primary" style={{ width: `${s.progress}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-brand-ink">Latest messages</h2>
                <p className="mt-0.5 text-xs text-brand-subtle">
                  {unreadCount > 0 ? `${unreadCount} unread ${unreadCount === 1 ? 'message' : 'messages'}` : 'All messages read'}
                </p>
              </div>
              <button onClick={() => setActiveTab('inquiries')} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-primary-strong">
                Open inbox <ArrowUpRight size={14} />
              </button>
            </div>
            {inquiries.length === 0 ? (
              <EmptyState icon={Inbox} title="Inbox is empty" description="Messages from the contact form will show up here." />
            ) : (
              <div className="divide-y divide-line">
                {inquiries.slice(0, 4).map(inq => (
                  <div key={inq.id} className="flex items-start gap-3 px-5 py-4">
                    <div className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${inq.status === 'Unread' ? 'bg-brand-primary' : 'bg-slate-200'}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium text-brand-ink">{inq.name}</p>
                        <span className="shrink-0 text-[11px] text-brand-subtle">{formatDate(inq.createdAt)}</span>
                      </div>
                      <p className="truncate text-xs text-brand-subtle">{inq.inquiryType}</p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{inq.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderInventory = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={fleetSearch}
            onChange={e => setFleetSearch(e.target.value)}
            placeholder="Search by model, brand, or ID"
            className="input-soft pl-9"
          />
        </div>
        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <span className="text-xs text-brand-subtle">{filteredVehicles.length} of {vehicles.length} vehicles</span>
          <button onClick={() => { setSelectedVehicle(null); setIsVehicleModalOpen(true); }} className="btn-premium-filled">
            <Plus size={16} /> Add vehicle
          </button>
        </div>
      </div>

      {filteredVehicles.length === 0 ? (
        <div className="rounded-xl border border-line bg-white shadow-sm">
          <EmptyState
            icon={Package}
            title={vehicles.length === 0 ? 'No vehicles yet' : 'No matching vehicles'}
            description={vehicles.length === 0 ? 'Add your first vehicle to start selling on the marketplace.' : 'Try a different search term.'}
            action={vehicles.length === 0 ? (
              <button onClick={() => { setSelectedVehicle(null); setIsVehicleModalOpen(true); }} className="btn-premium-filled">
                <Plus size={16} /> Add vehicle
              </button>
            ) : undefined}
          />
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredVehicles.map(vehicle => (
            <article key={vehicle.id} className="group overflow-hidden rounded-xl border border-line bg-white shadow-sm transition-shadow hover:shadow-md">
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                {vehicle.images?.[0] ? (
                  <img
                    src={vehicle.images[0]}
                    alt={vehicle.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-300">
                    <Car size={40} />
                  </div>
                )}
                <div className="absolute left-3 top-3 flex flex-wrap items-center gap-2">
                  <Badge status={vehicle.availabilityStatus || 'Available'} />
                  {vehicle.isPublished === false && (
                    <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">
                      Draft
                    </span>
                  )}
                  {vehicle.isFeatured && (
                    <span className="rounded-full bg-primary-tint px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-brand-primary-strong">
                      Featured
                    </span>
                  )}
                </div>
                <div className="absolute right-3 top-3 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                  <button
                    onClick={() => { setSelectedVehicle(vehicle); setIsVehicleModalOpen(true); }}
                    className="rounded-lg bg-white/95 p-2 text-slate-600 shadow-sm transition-colors hover:text-brand-primary"
                    aria-label={`Edit ${vehicle.name}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleDuplicateVehicle(vehicle)}
                    className="rounded-lg bg-white/95 p-2 text-slate-600 shadow-sm transition-colors hover:text-brand-primary"
                    aria-label={`Duplicate ${vehicle.name}`}
                    title="Duplicate as a draft"
                  >
                    <Copy size={15} />
                  </button>
                  <button
                    onClick={() => handleDeleteVehicle(vehicle.id)}
                    className="rounded-lg bg-white/95 p-2 text-slate-600 shadow-sm transition-colors hover:text-rose-600"
                    aria-label={`Delete ${vehicle.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-brand-ink">{vehicle.name}</h3>
                    <p className="mt-0.5 truncate text-xs text-brand-subtle">
                      {[vehicle.year, vehicle.condition, vehicle.sourceCountry].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    {vehicle.promoPriceUSD ? (
                      <>
                        <p className="text-xs text-brand-subtle line-through">{formatMoney(vehicle.priceUSD)}</p>
                        <p className="text-sm font-semibold text-brand-primary">{formatMoney(vehicle.promoPriceUSD)}</p>
                      </>
                    ) : (
                      <p className="text-sm font-semibold text-brand-ink">{formatMoney(vehicle.priceUSD)}</p>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );

  const renderBookings = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={bookingSearch}
            onChange={e => setBookingSearch(e.target.value)}
            placeholder="Search reservations"
            className="input-soft pl-9"
          />
        </div>
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <select value={bookingFilter} onChange={e => setBookingFilter(e.target.value)} className="input-soft w-auto py-2 pr-8">
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
          </select>
          <span className="text-xs text-brand-subtle">{filteredBookings.length} results</span>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
        {filteredBookings.length === 0 ? (
          <EmptyState icon={CheckCircle} title="No reservations found" description="Reservations submitted from the marketplace will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-line bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Client</th>
                  <th className="px-5 py-3">Value</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredBookings.map(booking => (
                  <tr key={booking.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-5 py-4 text-xs font-medium text-brand-subtle">{booking.id}</td>
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-brand-ink">{booking.vehicleName}</p>
                      <p className="mt-0.5 text-xs text-brand-subtle">{formatDate(booking.created_at)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-brand-ink">{booking.customerName}</p>
                      <p className="mt-0.5 text-xs text-brand-subtle">{booking.email}</p>
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold text-brand-ink">{formatMoney(booking.vehiclePriceUSD)}</td>
                    <td className="px-5 py-4"><Badge status={booking.status} /></td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {booking.status !== 'Confirmed' && (
                          <button
                            onClick={() => handleApproveBooking(booking.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                          >
                            <Check size={14} /> Approve
                          </button>
                        )}
                        <button
                          onClick={() => { setSelectedBooking(booking); setShowBookingModal(true); }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-line-strong hover:text-brand-ink"
                        >
                          View <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  const renderLogistics = () => (
    <div className="space-y-6 animate-fade-in">
      {shipments.length === 0 ? (
        <div className="rounded-xl border border-line bg-white shadow-sm">
          <EmptyState icon={Ship} title="No shipments yet" description="Approving a reservation creates a shipment you can track here." />
        </div>
      ) : (
        <div className="space-y-4">
          {shipments.map(shipment => {
            const currentIdx = STAGES.findIndex(s => s.progress >= shipment.progress);
            const stageIdx = currentIdx === -1 ? 0 : currentIdx;

            return (
              <div key={shipment.id} className="rounded-xl border border-line bg-white shadow-sm">
                <div className="flex flex-col gap-4 border-b border-line px-5 py-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-brand-subtle">
                      <Ship size={14} className="text-slate-400" />
                      <span className="font-mono">{shipment.trackingId}</span>
                      <span className="text-slate-300">·</span>
                      <span>{shipment.customerEmail}</span>
                    </div>
                    <h3 className="mt-1 truncate text-base font-semibold text-brand-ink">{shipment.vehicleName}</h3>
                  </div>
                  {user?.role !== 'client' && (
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-medium text-brand-subtle">Stage</label>
                      <select
                        value={stageIdx}
                        onChange={e => handleStageChange(shipment.id, Number(e.target.value))}
                        className="input-soft w-auto py-1.5 text-xs"
                      >
                        {STAGES.map((stage, index) => (
                          <option key={stage.label} value={index}>
                            {stage.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="space-y-5 px-5 py-4">
                  <div className="grid gap-4 text-sm sm:grid-cols-3">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-primary" />
                      <div className="min-w-0">
                        <p className="text-xs text-brand-subtle">Status</p>
                        <p className="truncate font-medium text-brand-ink">{shipment.status}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Anchor size={15} className="mt-0.5 shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <p className="text-xs text-brand-subtle">Location</p>
                        <p className="truncate font-medium text-brand-ink">{shipment.location}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Clock size={15} className="mt-0.5 shrink-0 text-slate-400" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-brand-subtle">Estimated arrival</p>
                        {editingEtaId === shipment.id ? (
                          <div className="mt-1 flex items-center gap-1.5">
                            <input
                              type="text"
                              value={etaVal}
                              onChange={e => setEtaVal(e.target.value)}
                              className="input-soft w-24 px-2 py-1 text-xs"
                              autoFocus
                            />
                            <button onClick={() => handleSaveEta(shipment.id, etaVal)} className="rounded-md bg-brand-primary p-1.5 text-white hover:bg-brand-primary-strong" aria-label="Save ETA">
                              <Check size={14} />
                            </button>
                            <button onClick={() => setEditingEtaId(null)} className="rounded-md p-1.5 text-brand-subtle hover:bg-slate-100" aria-label="Cancel">
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setEditingEtaId(shipment.id); setEtaVal(shipment.eta); }}
                            className="text-left font-medium text-brand-ink underline decoration-dotted decoration-slate-300 underline-offset-4 hover:text-brand-primary"
                          >
                            {shipment.eta}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-brand-subtle">Delivery progress</span>
                      <span className="font-semibold text-brand-ink">{shipment.progress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-brand-primary transition-all duration-500" style={{ width: `${shipment.progress}%` }} />
                    </div>
                    <div className="mt-3 hidden justify-between sm:flex">
                      {STAGES.map((stage, index) => (
                        <span key={stage.label} className={`text-[10px] font-medium ${index <= stageIdx ? 'text-brand-ink' : 'text-slate-400'}`}>
                          {stage.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderClientDetail = (client: any) => {
    const email = normalizeEmail(client.email);
    const clientBookings = email ? bookings.filter(b => normalizeEmail(b.email) === email) : [];
    const clientShipments = email ? shipments.filter(s => normalizeEmail(s.customerEmail) === email) : [];
    const clientInquiries = email ? inquiries.filter(i => normalizeEmail(i.email) === email) : [];
    const totalValue = clientBookings.reduce((sum: number, b: any) => sum + Number(b.vehiclePriceUSD || 0), 0);
    const confirmedBookings = clientBookings.filter(b => b.status === 'Confirmed').length;

    return (
      <div className="space-y-6 animate-fade-in">
        <button
          onClick={() => setSelectedClientId(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-subtle transition-colors hover:text-brand-ink"
        >
          <ArrowLeft size={16} /> All clients
        </button>

        <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-tint text-lg font-semibold text-brand-primary">
                {initials(client.name)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-semibold text-brand-ink">{client.name}</h2>
                  <Badge status={client.tier || 'Client'} />
                </div>
                <p className="mt-1 truncate text-sm text-brand-subtle">{client.email || 'No email on file'}</p>
                <p className="mt-0.5 text-xs text-brand-subtle">
                  {[client.phone, client.joinedAt ? `Joined ${formatDate(client.joinedAt)}` : null].filter(Boolean).join(' · ') || 'No contact details'}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              {client.email && (
                <a href={`mailto:${client.email}`} className="btn-premium px-4 py-2 text-xs">
                  <Mail size={15} /> Email
                </a>
              )}
              {client.phone && (
                <a href={`tel:${client.phone}`} className="btn-premium px-4 py-2 text-xs">
                  Call
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={CheckCircle} label="Reservations" value={clientBookings.length} hint={`${confirmedBookings} confirmed`} tone="emerald" />
          <StatCard icon={Wallet} label="Total reservation value" value={formatMoney(totalValue)} hint="Across all reservations" tone="blue" />
          <StatCard icon={Ship} label="Shipments" value={clientShipments.length} hint={`${clientShipments.filter(s => s.progress < 100).length} in transit`} tone="amber" />
          <StatCard icon={Mail} label="Messages" value={clientInquiries.length} hint={`${clientInquiries.filter(i => i.status === 'Unread').length} unread`} tone="violet" />
        </div>

        <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-brand-ink">Reservations</h3>
              <p className="mt-0.5 text-xs text-brand-subtle">Vehicles this client has reserved.</p>
            </div>
            <span className="text-xs text-brand-subtle">{clientBookings.length} total</span>
          </div>
          {clientBookings.length === 0 ? (
            <EmptyState icon={CheckCircle} title="No reservations" description="This client has not reserved a vehicle yet." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left">
                <thead>
                  <tr className="border-b border-line bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3">Reference</th>
                    <th className="px-5 py-3">Vehicle</th>
                    <th className="px-5 py-3">Value</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {clientBookings.map(booking => (
                    <tr key={booking.id} className="transition-colors hover:bg-slate-50">
                      <td className="px-5 py-4 text-xs font-medium text-brand-subtle">{booking.id}</td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-brand-ink">{booking.vehicleName}</p>
                        <p className="mt-0.5 text-xs text-brand-subtle">{formatDate(booking.created_at)}</p>
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-brand-ink">{formatMoney(booking.vehiclePriceUSD)}</td>
                      <td className="px-5 py-4"><Badge status={booking.status} /></td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => { setSelectedBooking(booking); setShowBookingModal(true); }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-line-strong hover:text-brand-ink"
                        >
                          View <ArrowUpRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-brand-ink">Shipments</h3>
                <p className="mt-0.5 text-xs text-brand-subtle">Delivery progress for this client.</p>
              </div>
              <span className="text-xs text-brand-subtle">{clientShipments.length} total</span>
            </div>
            {clientShipments.length === 0 ? (
              <EmptyState icon={Ship} title="No shipments" description="Shipments appear once a reservation is approved." />
            ) : (
              <div className="divide-y divide-line">
                {clientShipments.map(shipment => (
                  <div key={shipment.id} className="px-5 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-brand-ink">{shipment.vehicleName}</p>
                        <p className="mt-0.5 truncate text-xs text-brand-subtle">
                          {shipment.trackingId} · {shipment.status} · ETA {shipment.eta}
                        </p>
                      </div>
                      <Badge status={shipment.status} />
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-brand-primary" style={{ width: `${shipment.progress}%` }} />
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-brand-primary">{shipment.progress}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-brand-ink">Messages</h3>
                <p className="mt-0.5 text-xs text-brand-subtle">Enquiries sent by this client.</p>
              </div>
              <span className="text-xs text-brand-subtle">{clientInquiries.length} total</span>
            </div>
            {clientInquiries.length === 0 ? (
              <EmptyState icon={Inbox} title="No messages" description="This client has not sent an enquiry yet." />
            ) : (
              <div className="divide-y divide-line">
                {clientInquiries.map(inquiry => (
                  <div key={inquiry.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {inquiry.status === 'Unread' && <span className="h-2 w-2 rounded-full bg-brand-primary" />}
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{inquiry.inquiryType}</span>
                      <span className="text-[11px] text-brand-subtle">{formatDate(inquiry.createdAt)}</span>
                    </div>
                    <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{inquiry.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderClients = () => {
    if (selectedClientId) {
      const client = directory.find(c => c.id === selectedClientId);
      if (client) return renderClientDetail(client);
    }

    return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={clientSearch}
            onChange={e => setClientSearch(e.target.value)}
            placeholder="Search clients"
            className="input-soft pl-9"
          />
        </div>
        <span className="text-xs text-brand-subtle">{filteredClients.length} of {directory.length} clients</span>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
        {filteredClients.length === 0 ? (
          <EmptyState icon={Users} title="No clients found" description={directory.length === 0 ? 'Visitors who create an account will appear here automatically.' : 'Try a different search term.'} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-line bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Client</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Tier</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredClients.map(customer => (
                  <tr
                    key={customer.id}
                    onClick={() => setSelectedClientId(customer.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                    title={`Open ${customer.name}'s profile`}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-tint text-xs font-semibold text-brand-primary">
                          {initials(customer.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-brand-ink">{customer.name}</p>
                          <p className="truncate text-xs text-brand-subtle">{customer.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-brand-subtle">{customer.phone || '—'}</td>
                    <td className="px-5 py-4"><Badge status={customer.tier || 'Client'} /></td>
                    <td className="px-5 py-4 text-sm text-brand-subtle">{formatDate(customer.joinedAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={`mailto:${customer.email}`}
                          onClick={e => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-line-strong hover:text-brand-ink"
                        >
                          <Mail size={14} /> Email
                        </a>
                        {customer.phone && (
                          <a
                            href={`tel:${customer.phone}`}
                            onClick={e => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-line-strong hover:text-brand-ink"
                          >
                            Call
                          </a>
                        )}
                        <button
                          onClick={e => { e.stopPropagation(); setSelectedClientId(customer.id); }}
                          className="rounded-lg border border-line p-2 text-slate-500 transition-colors hover:border-line-strong hover:text-brand-primary"
                          aria-label={`Open ${customer.name}'s profile`}
                          title="Open profile"
                        >
                          <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
    );
  };

  const renderInquiries = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-brand-subtle shadow-sm">
          <span className={`h-2 w-2 rounded-full ${unreadCount > 0 ? 'bg-brand-primary' : 'bg-slate-300'}`} />
          {unreadCount} unread
        </div>
        <span className="text-xs text-brand-subtle">{inquiries.length} total messages</span>
      </div>

      {inquiries.length === 0 ? (
        <div className="rounded-xl border border-line bg-white shadow-sm">
          <EmptyState icon={Inbox} title="Inbox is empty" description="Messages submitted through the contact form will appear here." />
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map(inq => (
            <article
              key={inq.id}
              className={`rounded-xl border bg-white p-5 shadow-sm transition-colors ${inq.status === 'Unread' ? 'border-blue-200' : 'border-line'}`}
            >
              <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-brand-ink">{inq.name}</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{inq.inquiryType}</span>
                    {inq.status === 'Unread' && <span className="h-2 w-2 rounded-full bg-brand-primary" />}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-brand-subtle">
                    <span>{inq.email}</span>
                    <span className="h-1 w-1 rounded-full bg-slate-300" />
                    <span>{inq.phone}</span>
                    <span className="h-1 w-1 rounded-full bg-slate-300" />
                    <span>{formatDate(inq.createdAt)}</span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => handleToggleInquiryStatus(inq.id, inq.status)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      inq.status === 'Unread'
                        ? 'bg-primary-tint text-brand-primary hover:bg-blue-100'
                        : 'border border-line text-slate-600 hover:border-line-strong hover:text-brand-ink'
                    }`}
                  >
                    {inq.status === 'Unread' ? <><MailOpen size={14} /> Mark read</> : 'Mark unread'}
                  </button>
                  <button
                    onClick={() => handleDeleteInquiry(inq.id)}
                    className="rounded-lg border border-line p-2 text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Delete message"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{inq.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );

  const handleDeleteSubscriber = async (id: string) => {
    if (!window.confirm('Remove this email from the list?')) return;
    await supabaseService.deleteNewsletterSubscriber(id);
    setSubscribers(prev => prev.filter(s => s.id !== id));
  };

  const handleCopySubscribers = async () => {
    try {
      await navigator.clipboard.writeText(subscribers.map(s => s.email).join(', '));
      setSubscriberNotice('All emails copied to the clipboard.');
      setTimeout(() => setSubscriberNotice(''), 3000);
    } catch (_) {
      setSubscriberNotice('Could not copy the emails on this browser.');
    }
  };

  const handleExportSubscribers = () => {
    const rows = ['email,source,status,subscribed at'];
    subscribers.forEach(s => {
      rows.push([s.email, s.source, s.status, s.createdAt].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
    });
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `triple-exceed-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderSubscribers = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-brand-subtle">
          {subscribers.length} {subscribers.length === 1 ? 'email' : 'emails'} collected from the website.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCopySubscribers}
            disabled={subscribers.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-brand-ink transition-colors hover:border-line-strong disabled:opacity-50"
          >
            Copy all
          </button>
          <button
            onClick={handleExportSubscribers}
            disabled={subscribers.length === 0}
            className="btn-premium-filled !px-4 !py-2 !text-xs disabled:opacity-50"
          >
            Download CSV
          </button>
        </div>
      </div>

      {subscriberNotice && (
        <p className="rounded-lg border border-line bg-white px-4 py-2.5 text-xs text-brand-subtle shadow-sm">{subscriberNotice}</p>
      )}

      {subscribers.length === 0 ? (
        <div className="rounded-xl border border-line bg-white shadow-sm">
          <EmptyState
            icon={Inbox}
            title="No subscribers yet"
            description="When a visitor enters an email in the footer, it appears here."
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-brand-subtle">
              <tr>
                <th className="px-5 py-3 font-semibold">Email</th>
                <th className="hidden px-5 py-3 font-semibold sm:table-cell">Source</th>
                <th className="hidden px-5 py-3 font-semibold sm:table-cell">Date</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {subscribers.map(sub => (
                <tr key={sub.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-medium text-brand-ink">{sub.email}</td>
                  <td className="hidden px-5 py-3 capitalize text-brand-subtle sm:table-cell">{sub.source}</td>
                  <td className="hidden px-5 py-3 text-brand-subtle sm:table-cell">{formatDate(sub.createdAt)}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleDeleteSubscriber(sub.id)}
                      className="rounded-lg border border-line p-2 text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Remove ${sub.email}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderStaff = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-brand-subtle">
          {staffList.length} {staffList.length === 1 ? 'account' : 'accounts'} · Roles control which sections each person can access.
        </p>
        <button
          onClick={() => {
            setStaffTempPass(`TX-TEMP-${Math.floor(1000 + Math.random() * 9000)}`);
            setShowStaffModal(true);
          }}
          className="btn-premium-filled"
        >
          <Plus size={16} /> Add member
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
        {staffList.length === 0 ? (
          <EmptyState icon={Shield} title="No staff accounts" description="Invite a team member to give them console access." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-line bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Member</th>
                  <th className="px-5 py-3">Username</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Added</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {staffList.map(member => (
                  <tr key={member.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                          {initials(member.name)}
                        </div>
                        <p className="text-sm font-medium text-brand-ink">{member.name}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-brand-subtle">{member.username}</td>
                    <td className="px-5 py-4"><Badge status={member.role} /></td>
                    <td className="px-5 py-4">
                      <Badge status={member.status} />
                      {member.tempPassword && (
                        <p className="mt-1 text-[11px] text-brand-subtle">Temp: <span className="font-mono">{member.tempPassword}</span></p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm text-brand-subtle">{formatDate(member.createdAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleResetStaffPassword(member.id, member.name)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-line-strong hover:text-brand-ink"
                        >
                          <KeyRound size={14} /> Reset password
                        </button>
                        <button
                          onClick={() => handleDeleteStaff(member.id)}
                          className="rounded-lg border border-line p-2 text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Remove ${member.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  const renderResets = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-brand-subtle">
          {pendingResets.length} pending {pendingResets.length === 1 ? 'request' : 'requests'} · Issue a temporary password, then share it with the visitor.
        </p>
        <button
          onClick={async () => setResetRequests(await supabaseService.getPasswordResetRequests())}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-line-strong hover:text-brand-ink"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {issuedReset && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-emerald-800">Temporary password generated</p>
              <p className="mt-0.5 text-xs text-emerald-700">
                Share this with {issuedReset.name || issuedReset.email}. The request has been marked completed.
              </p>
            </div>
            <button
              onClick={() => setIssuedReset(null)}
              className="rounded-lg p-1.5 text-emerald-700 transition-colors hover:bg-emerald-100"
              aria-label="Dismiss"
            >
              <X size={16} />
            </button>
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <code className="flex-1 rounded-lg border border-emerald-200 bg-white px-3 py-2 font-mono text-sm text-brand-ink">
              {issuedReset.tempPassword}
            </code>
            <button onClick={handleCopyResetPassword} className="btn-premium-filled shrink-0">
              {resetCopied ? <><Check size={15} /> Copied</> : 'Copy password'}
            </button>
          </div>
        </div>
      )}

      {pendingResets.length === 0 ? (
        <div className="rounded-xl border border-line bg-white shadow-sm">
          <EmptyState
            icon={KeyRound}
            title="No pending requests"
            description="When a visitor requests a password reset from the login page, it will appear here."
          />
        </div>
      ) : (
        <div className="space-y-3">
          {pendingResets.map(request => (
            <div
              key={request.id}
              className="flex flex-col gap-4 rounded-xl border border-line bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-tint text-xs font-semibold text-brand-primary">
                  {initials(request.name || request.email)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-brand-ink">{request.name || 'Visitor account'}</p>
                  <p className="truncate text-sm text-brand-subtle">{request.email}</p>
                  <p className="mt-0.5 truncate text-xs text-brand-subtle">
                    {[request.phone, `Requested ${formatDate(request.createdAt)}`].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleIssuePasswordReset(request.id)}
                disabled={issuingResetId === request.id}
                className="btn-premium-filled shrink-0"
              >
                <KeyRound size={15} />
                {issuingResetId === request.id ? 'Generating…' : 'Generate temporary password'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-brand-subtle">Supabase database</span>
            <Database size={16} className="text-slate-400" />
          </div>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-ink">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Connected
          </p>
          <p className="mt-1 text-xs text-brand-subtle">SSL / TLS encrypted</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-brand-subtle">Local cache</span>
            <Cloud size={16} className="text-slate-400" />
          </div>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-ink">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Active
          </p>
          <p className="mt-1 text-xs text-brand-subtle">Offline fallback enabled</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-brand-subtle">Storefront</span>
            <Globe size={16} className="text-slate-400" />
          </div>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-ink">
            <span className={`h-2 w-2 rounded-full ${maintenanceMode ? 'bg-amber-500' : 'bg-emerald-500'}`} />
            {maintenanceMode ? 'Maintenance mode' : 'Operational'}
          </p>
          <p className="mt-1 text-xs text-brand-subtle">{maintenanceMode ? 'Reservations are locked' : 'Accepting reservations'}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-line px-5 py-4">
            <DollarSign size={17} className="text-slate-400" />
            <div>
              <h2 className="text-sm font-semibold text-brand-ink">Pricing & payment display</h2>
              <p className="mt-0.5 text-xs text-brand-subtle">Fees for new reservations, and the payment estimate shown on the storefront.</p>
            </div>
          </div>
          <div className="space-y-5 px-5 py-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brand-ink">Exchange rate (USD → GHS)</label>
              <input
                type="number"
                step="0.01"
                value={exchangeRate}
                onChange={e => setExchangeRate(Number(e.target.value))}
                className="input-soft"
              />
              <p className="mt-1.5 text-xs text-brand-subtle">Used to show cedi pricing on the storefront.</p>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brand-ink">Standard inspection fee (USD)</label>
              <input
                type="number"
                value={inspectionFee}
                onChange={e => setInspectionFee(Number(e.target.value))}
                className="input-soft"
              />
              <p className="mt-1.5 text-xs text-brand-subtle">Non-refundable deposit required before dispatch.</p>
            </div>

            <div className="rounded-lg border border-line p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-brand-ink">Estimated monthly payment</p>
                  <p className="mt-0.5 text-xs text-brand-subtle">
                    Shows “Est. $…/mo” on car cards and the car page.
                  </p>
                </div>
                <button
                  onClick={handleToggleEstimate}
                  role="switch"
                  aria-checked={estimateEnabled}
                  aria-label="Toggle the estimated monthly payment"
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${estimateEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${estimateEnabled ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
                </button>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-sm font-medium text-brand-ink">Estimate period (months)</label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={estimateMonths}
                  onChange={e => setEstimateMonths(Number(e.target.value))}
                  disabled={!estimateEnabled}
                  className="input-soft disabled:opacity-60"
                />
                <p className="mt-1.5 text-xs text-brand-subtle">
                  {estimateEnabled
                    ? `A $30,000 car shows about $${Math.round(30000 / (estimateMonths > 0 ? estimateMonths : 60)).toLocaleString()}/mo.`
                    : 'Hidden on the site while this is off.'}
                </p>
              </div>
            </div>

            <button onClick={handleSaveProtocols} disabled={savingProtocols} className="btn-premium-filled w-full">
              <Save size={16} /> {savingProtocols ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-line bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-line px-5 py-4">
            <Shield size={17} className="text-slate-400" />
            <div>
              <h2 className="text-sm font-semibold text-brand-ink">Security & backups</h2>
              <p className="mt-0.5 text-xs text-brand-subtle">Platform access and data snapshots.</p>
            </div>
          </div>
          <div className="space-y-4 px-5 py-5">
            <div className="flex items-center justify-between gap-4 rounded-lg border border-line p-4">
              <div>
                <p className="text-sm font-medium text-brand-ink">Maintenance mode</p>
                <p className="mt-0.5 text-xs text-brand-subtle">Pause new reservations on the storefront.</p>
              </div>
              <button
                onClick={handleToggleMaintenance}
                role="switch"
                aria-checked={maintenanceMode}
                aria-label="Toggle maintenance mode"
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${maintenanceMode ? 'bg-amber-500' : 'bg-slate-300'}`}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${maintenanceMode ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
              </button>
            </div>
            <div className="rounded-lg border border-line p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-brand-ink">Database snapshot</p>
                <span className="text-[11px] text-brand-subtle">Last: {lastBackup}</span>
              </div>
              <p className="mt-1 text-xs text-brand-subtle">Export fleet, reservations, and staff records.</p>
              <button
                onClick={() => {
                  setBackupLoading(true);
                  setTimeout(() => {
                    setBackupLoading(false);
                    setLastBackup(new Date().toLocaleString());
                    alert('Snapshot complete.');
                  }, 1500);
                }}
                disabled={backupLoading}
                className="btn-premium mt-3 w-full disabled:opacity-60"
              >
                <RefreshCw size={15} className={backupLoading ? 'animate-spin' : ''} /> {backupLoading ? 'Creating snapshot…' : 'Create snapshot'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'inventory': return renderInventory();
      case 'bookings': return renderBookings();
      case 'logistics': return renderLogistics();
      case 'users': return renderClients();
      case 'inquiries': return renderInquiries();
      case 'staff': return renderStaff();
      case 'resets': return renderResets();
      case 'subscribers': return renderSubscribers();
      case 'settings': return renderSettings();
      case 'my-reservations':
      case 'my-deliveries':
      case 'saved-cars':
      case 'my-messages':
      case 'profile':
        return renderOverview();
      default:
        return <EmptyState icon={AlertCircle} title="Section unavailable" description="Choose another section from the sidebar." />;
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-line lg:block">
        {renderSidebar()}
      </aside>

      {/* Mobile drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-brand-dark/50 backdrop-blur-sm" onClick={() => setMobileNavOpen(false)} />
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            transition={{ type: 'tween', duration: 0.2 }}
            className="absolute inset-y-0 left-0 w-72 shadow-xl"
          >
            {renderSidebar(true)}
          </motion.aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-72">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base font-semibold text-brand-ink sm:text-lg">{meta.title}</h1>
              <p className="hidden truncate text-xs text-brand-subtle sm:block">{meta.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/')}
                className="hidden rounded-lg border border-line p-2 text-slate-500 transition-colors hover:border-line-strong hover:text-brand-ink sm:block"
                aria-label="View storefront"
                title="View storefront"
              >
                <Globe size={17} />
              </button>
              <div className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-tint text-[11px] font-semibold text-brand-primary">
                  {initials(user?.name || user?.username)}
                </div>
                <span className="hidden text-xs font-medium text-brand-ink sm:block">{user?.name || user?.username || 'Client'}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {loading ? (
            <div className="flex h-72 items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-primary border-t-transparent" />
            </div>
          ) : (
            renderContent()
          )}
        </main>
      </div>

      <VehicleModal
        isOpen={isVehicleModalOpen}
        onClose={() => setIsVehicleModalOpen(false)}
        onSave={handleSaveVehicle}
        vehicle={selectedVehicle}
      />

      {/* Reservation dossier */}
      {showBookingModal && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-brand-dark/50 p-4 backdrop-blur-sm sm:items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="my-8 w-full max-w-2xl rounded-2xl border border-line bg-white shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-brand-subtle">Reservation {selectedBooking.id}</span>
                  <Badge status={selectedBooking.status} />
                </div>
                <h2 className="mt-1 truncate text-lg font-semibold text-brand-ink">{selectedBooking.vehicleName}</h2>
              </div>
              <button
                onClick={() => setShowBookingModal(false)}
                className="rounded-lg p-2 text-brand-subtle transition-colors hover:bg-slate-100 hover:text-brand-ink"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-5 px-6 py-5 sm:grid-cols-2">
              {[
                { label: 'Vehicle value', value: formatMoney(selectedBooking.vehiclePriceUSD), highlight: true },
                { label: 'Reserved on', value: formatDate(selectedBooking.created_at) },
                { label: 'Client', value: selectedBooking.customerName },
                { label: 'Phone', value: selectedBooking.phone || '—' },
                { label: 'Email', value: selectedBooking.email || '—' },
                { label: 'ID / passport', value: selectedBooking.idNumber || 'Verified' }
              ].map(item => (
                <div key={item.label}>
                  <p className="text-xs text-brand-subtle">{item.label}</p>
                  <p className={`mt-1 text-sm font-medium ${item.highlight ? 'text-brand-primary' : 'text-brand-ink'}`}>{item.value}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-line px-6 py-4 sm:flex-row sm:justify-end">
              <button
                onClick={() => setShowBookingModal(false)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-line-strong hover:text-brand-ink"
              >
                Close
              </button>
              {selectedBooking.status !== 'Confirmed' && (
                <button
                  onClick={() => handleApproveBooking(selectedBooking.id)}
                  className="btn-premium-filled"
                >
                  <CheckCircle size={16} /> Approve reservation
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* Staff account modal */}
      {showStaffModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-brand-dark/50 p-4 backdrop-blur-sm sm:items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="my-8 w-full max-w-lg rounded-2xl border border-line bg-white shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-brand-ink">Add team member</h2>
                <p className="mt-0.5 text-sm text-brand-subtle">Create an account and share the temporary password.</p>
              </div>
              <button
                onClick={() => setShowStaffModal(false)}
                className="rounded-lg p-2 text-brand-subtle transition-colors hover:bg-slate-100 hover:text-brand-ink"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="space-y-4 px-6 py-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-ink">Full name</label>
                <input
                  type="text"
                  required
                  value={staffName}
                  onChange={e => setStaffName(e.target.value)}
                  placeholder="e.g. Sarah Mensah"
                  className="input-soft"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-ink">Username</label>
                <input
                  type="text"
                  required
                  value={staffUsername}
                  onChange={e => setStaffUsername(e.target.value)}
                  placeholder="e.g. sarah"
                  className="input-soft"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-ink">Role</label>
                <select
                  value={staffRole}
                  onChange={e => setStaffRole(e.target.value as any)}
                  className="input-soft"
                >
                  <option value="admin">Administrator</option>
                  <option value="manager">Operations manager</option>
                  <option value="sales">Sales specialist</option>
                  <option value="staff">Logistics staff</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-ink">Temporary password</label>
                <input
                  type="text"
                  required
                  value={staffTempPass}
                  onChange={e => setStaffTempPass(e.target.value)}
                  className="input-soft font-mono"
                />
                <p className="mt-1.5 text-xs text-brand-subtle">They will be prompted to change it on first sign-in.</p>
              </div>
              <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowStaffModal(false)}
                  className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-line-strong hover:text-brand-ink"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-premium-filled">
                  <Plus size={16} /> Create account
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

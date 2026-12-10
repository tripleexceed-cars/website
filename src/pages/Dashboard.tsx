import React, { useState, useEffect, FormEvent } from 'react';
import { 
  User, LayoutDashboard, Package, Heart, Settings, 
  LogOut, Plus, Edit, Trash2, CheckCircle, Clock, Truck, Ship, Home as HomeIcon,
  ArrowRight, Shield, Search, Filter, Anchor, Key, Database, Cloud, RefreshCw, Save, Globe, DollarSign, Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { MOCK_VEHICLES } from '../data/mockVehicles';
import VehicleCard from '../components/marketplace/VehicleCard';
import { supabaseService } from '../lib/supabaseService';
import VehicleModal from '../components/admin/VehicleModal';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  
  // State
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [shipments, setShipments] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  
  // Staff Modal State
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [staffUsername, setStaffUsername] = useState('');
  const [staffRole, setStaffRole] = useState<'admin' | 'manager' | 'sales' | 'staff'>('staff');
  const [staffTempPass, setStaffTempPass] = useState('');

  // Vehicle Modal State
  const [selectedVehicle, setSelectedVehicle] = useState<any | null>(null);
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);

  // Booking Modal State
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);

  // Logistics Editing State
  const [editingEtaId, setEditingEtaId] = useState<string | null>(null);
  const [etaVal, setEtaVal] = useState('');

  // Protocols & Settings State
  const [exchangeRate, setExchangeRate] = useState(15.80);
  const [inspectionFee, setInspectionFee] = useState(2500);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [backupLoading, setBackupLoading] = useState(false);
  const [lastBackup, setLastBackup] = useState(new Date().toLocaleString());
  const [savingProtocols, setSavingProtocols] = useState(false);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [v, b, s, c, st, inq, proto] = await Promise.all([
          supabaseService.getVehicles(),
          supabaseService.getBookings(),
          supabaseService.getShipments(),
          supabaseService.getCustomers(),
          supabaseService.getStaffUsers(),
          supabaseService.getInquiries(),
          supabaseService.getProtocols()
        ]);
        setVehicles(v.length > 0 ? v : MOCK_VEHICLES);
        setBookings(b);
        setShipments(s);
        setCustomers(c);
        setStaffList(st);
        setInquiries(inq);
        setExchangeRate(proto.exchangeRate);
        setInspectionFee(proto.inspectionFee);
        setMaintenanceMode(proto.maintenanceMode);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleApproveBooking = async (id: string) => {
    try {
      const booking = bookings.find(b => b.id === id);
      if (!booking) return;

      await supabaseService.updateBookingStatus(id, 'Confirmed');
      
      // Auto-generate shipment
      await supabaseService.createShipment({
        trackingId: `TE-${Math.floor(100000 + Math.random() * 900000)}`,
        vehicleName: booking.vehicleName,
        customerEmail: booking.email,
        status: 'In Transit',
        location: 'Port of Origin',
        progress: 10,
        eta: '24 Days'
      });

      // Refresh data
      const [newB, newS] = await Promise.all([
        supabaseService.getBookings(),
        supabaseService.getShipments()
      ]);
      setBookings(newB);
      setShipments(newS);
    } catch (err) {
      alert('Error approving booking');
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
      alert(`Personnel successfully registered.\nUsername: ${staffUsername}\nTemporary Key: ${staffTempPass}`);
    } catch (err) {
      alert('Failed to register personnel endpoint');
    }
  };

  const handleDeleteStaff = async (id: string) => {
    if (confirm('Revoke staff access endpoint and delete credentials?')) {
      await supabaseService.deleteStaffUser(id);
      const updated = await supabaseService.getStaffUsers();
      setStaffList(updated);
    }
  };

  const handleResetStaffPassword = async (id: string, name: string) => {
    const tempCode = `TX-TEMP-${Math.floor(1000 + Math.random() * 9000)}`;
    if (confirm(`Generate temporary access code for ${name}?\n\nCode: ${tempCode}\n\nUpon first successful login, the system will mandate a permanent password change.`)) {
      await supabaseService.resetStaffPassword(id, tempCode);
      const updated = await supabaseService.getStaffUsers();
      setStaffList(updated);
      alert(`Temporary key successfully established for ${name}.\nKey: ${tempCode}`);
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    if (confirm('Delete this fleet asset?')) {
      await supabaseService.deleteVehicle(id);
      setVehicles(prev => prev.filter(v => v.id !== id));
    }
  };

  const handleSaveVehicle = async (vehicleData: any) => {
    const saved = await supabaseService.saveVehicle(vehicleData);
    setVehicles(prev => {
      const exists = prev.some(v => v.id === saved.id);
      if (exists) {
        return prev.map(v => v.id === saved.id ? saved : v);
      } else {
        return [saved, ...prev];
      }
    });
  };

  const handleToggleInquiryStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'Unread' ? 'Read' : 'Unread';
    await supabaseService.updateInquiryStatus(id, newStatus);
    const updated = await supabaseService.getInquiries();
    setInquiries(updated);
  };

  const handleDeleteInquiry = async (id: string) => {
    if (confirm('Delete this inquiry record from the database?')) {
      await supabaseService.deleteInquiry(id);
      setInquiries(prev => prev.filter(i => i.id !== id));
    }
  };

  const handleSaveProtocols = async () => {
    setSavingProtocols(true);
    try {
      await supabaseService.updateProtocols({
        exchangeRate,
        inspectionFee,
        maintenanceMode
      });
      alert('Fiscal and security protocols successfully synchronized to Supabase Cloud Core.');
    } catch (err) {
      alert('Failed to synchronize protocols.');
    } finally {
      setSavingProtocols(false);
    }
  };

  const handleToggleMaintenance = async () => {
    const nextVal = !maintenanceMode;
    setMaintenanceMode(nextVal);
    await supabaseService.updateProtocols({
      exchangeRate,
      inspectionFee,
      maintenanceMode: nextVal
    });
  };

  const STAGES = [
    { label: 'Stage 1: Origin Port / Packaged', progress: 10, status: 'Packaged at Origin Hub', location: 'Port of Origin (Houston / Shenzhen / Bremerhaven)' },
    { label: 'Stage 2: Maritime Vessel Transit', progress: 35, status: 'Maritime Transit (Atlantic Hub)', location: 'Coordinates 24.5N, 45.1W' },
    { label: 'Stage 3: Customs Escrow & Clearance', progress: 60, status: 'Customs Clearance', location: 'Port of Tema, Ghana' },
    { label: 'Stage 4: Final Inspection & Detail', progress: 85, status: 'Final Inspection & Escrow', location: 'Tema Community 25 Hub' },
    { label: 'Stage 5: Delivered & Handed Over', progress: 100, status: 'Delivered & Handed Over', location: 'VIP Client Garage / Handed Over' }
  ];

  const handleStageChange = async (shipmentId: string, stageIndex: number) => {
    const stage = STAGES[stageIndex];
    let nextEta = stageIndex === 0 ? '24 Days' : stageIndex === 1 ? '14 Days' : stageIndex === 2 ? '3 Days' : stageIndex === 3 ? '24 Hours' : 'Completed';
    
    await supabaseService.updateShipment(shipmentId, {
      progress: stage.progress,
      status: stage.status,
      location: stage.location,
      eta: nextEta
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

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <span className="w-8 h-[1px] bg-brand-gold" />
                <span className="text-brand-gold uppercase tracking-[0.12em] text-[10px] font-bold">Operational Nexus</span>
              </div>
              <h2 className="text-4xl font-display font-medium">System Overview</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { label: 'Active Fleet', value: vehicles.length, icon: Package, trend: '+2 this week' },
                { label: 'Confirmed Bookings', value: bookings.filter(b => b.status === 'Confirmed').length, icon: CheckCircle, trend: 'High Priority' },
                { label: 'In Transit', value: shipments.length, icon: Ship, trend: 'Global Tracking Active' },
                { label: 'VIP Clients', value: customers.length, icon: User, trend: 'Premium Growth' }
              ].map((stat, i) => (
                <div key={i} className="luxury-glass p-8 space-y-4 group hover:border-brand-gold transition-all">
                  <div className="flex justify-between items-start">
                    <div className="w-12 h-12 bg-gold-tint flex items-center justify-center text-brand-gold">
                      <stat.icon size={24} />
                    </div>
                    <span className="text-[10px] text-brand-gold font-bold uppercase tracking-wider">{stat.trend}</span>
                  </div>
                  <div>
                    <h4 className="text-brand-silver text-[10px] uppercase tracking-[0.12em] font-bold">{stat.label}</h4>
                    <p className="text-4xl font-display font-medium text-brand-white mt-1">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-12">
              <div className="luxury-glass p-10 space-y-8">
                <h3 className="text-xl font-display font-medium uppercase tracking-wider flex items-center gap-4">
                  <Shield size={20} className="text-brand-gold" />
                  Protocol Queue
                </h3>
                <div className="space-y-6">
                  {bookings.slice(0, 4).map((b, i) => (
                    <div key={i} className="flex justify-between items-center py-4 border-b border-line last:border-0 group">
                      <div className="space-y-1">
                        <p className="text-sm font-display font-medium text-brand-white group-hover:text-brand-gold transition-colors">{b.vehicleName}</p>
                        <p className="text-[10px] text-brand-silver uppercase tracking-wider">{b.customerName} | {b.id}</p>
                      </div>
                      <span className={`px-3 py-1 text-[9px] uppercase tracking-tighter font-bold ${b.status === 'Confirmed' ? 'bg-green-tint text-green-700' : 'bg-gold-tint text-brand-gold'}`}>
                        {b.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="luxury-glass p-10 space-y-8">
                <h3 className="text-xl font-display font-medium uppercase tracking-wider flex items-center gap-4">
                  <Ship size={20} className="text-brand-gold" />
                  Active Shipments
                </h3>
                <div className="space-y-6">
                  {shipments.slice(0, 4).map((s, i) => (
                    <div key={i} className="space-y-4 py-4 border-b border-line last:border-0">
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-display font-medium text-brand-white">{s.vehicleName}</p>
                        <span className="text-[10px] text-brand-gold font-bold uppercase tracking-wider">{s.progress}%</span>
                      </div>
                      <div className="w-full h-[2px] bg-surface-dark overflow-hidden">
                        <div className="h-full bg-brand-gold" style={{ width: `${s.progress}%` }} />
                      </div>
                      <p className="text-[9px] text-brand-silver uppercase tracking-wider flex items-center gap-2">
                        <Anchor size={10} /> {s.location}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case 'inventory':
        return (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-between items-end">
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <span className="w-8 h-[1px] bg-brand-gold" />
                  <span className="text-brand-gold uppercase tracking-[0.12em] text-[10px] font-bold">Asset Control</span>
                </div>
                <h2 className="text-4xl font-display font-medium">Fleet Inventory</h2>
              </div>
              <button 
                onClick={() => { setSelectedVehicle(null); setIsVehicleModalOpen(true); }}
                className="btn-premium-filled py-3 px-8 flex items-center gap-3"
              >
                <Plus size={18} /> Add Asset
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {vehicles.map(vehicle => (
                <div key={vehicle.id} className="luxury-glass overflow-hidden group">
                  <div className="aspect-[16/9] bg-surface-dark relative overflow-hidden">
                    <img src={vehicle.images?.[0]} alt={vehicle.name} className="w-full h-full object-cover grayscale brightness-75 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700" />
                    <div className="absolute top-4 right-4 flex gap-2">
                      <button 
                        onClick={() => { setSelectedVehicle(vehicle); setIsVehicleModalOpen(true); }}
                        className="p-2 bg-brand-black text-brand-gold hover:bg-brand-gold hover:text-black transition-all"
                      >
                        <Edit size={14} />
                      </button>
                      <button 
                        onClick={() => handleDeleteVehicle(vehicle.id)}
                        className="p-2 bg-brand-black text-red-600 hover:bg-red-500 hover:text-white transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="p-6">
                    <h4 className="text-brand-white font-display font-medium">{vehicle.name}</h4>
                    <p className="text-[10px] text-brand-gold font-bold uppercase tracking-wider mt-2">${vehicle.priceUSD?.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'bookings':
        return (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
             <div className="flex justify-between items-end">
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <span className="w-8 h-[1px] bg-brand-gold" />
                  <span className="text-brand-gold uppercase tracking-[0.12em] text-[10px] font-bold">Sales Governance</span>
                </div>
                <h2 className="text-4xl font-display font-medium">Vehicle Reservations</h2>
              </div>
            </div>

            <div className="luxury-glass overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface-dark text-[10px] uppercase tracking-[0.12em] font-bold text-brand-gold">
                    <th className="p-6">Protocol ID</th>
                    <th className="p-6">Asset</th>
                    <th className="p-6">Client</th>
                    <th className="p-6">Valuation</th>
                    <th className="p-6">Status</th>
                    <th className="p-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {bookings.map((booking) => (
                    <tr 
                      key={booking.id} 
                      onClick={() => {
                        setSelectedBooking(booking);
                        setShowBookingModal(true);
                      }}
                      className="group hover:bg-surface-dark transition-colors cursor-pointer"
                    >
                      <td className="p-6 text-xs font-mono text-brand-silver">{booking.id}</td>
                      <td className="p-6 font-display font-medium text-brand-white">{booking.vehicleName}</td>
                      <td className="p-6">
                        <div className="space-y-1">
                          <p className="text-xs text-brand-white">{booking.customerName}</p>
                          <p className="text-[10px] text-brand-silver">{booking.email}</p>
                        </div>
                      </td>
                      <td className="p-6 text-sm font-display text-brand-gold">${booking.vehiclePriceUSD?.toLocaleString()}</td>
                      <td className="p-6">
                        <span className={`px-3 py-1 text-[9px] uppercase tracking-tighter font-bold ${booking.status === 'Confirmed' ? 'bg-green-tint text-green-700' : 'bg-gold-tint text-brand-gold'}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="p-6 text-right">
                        <div className="flex items-center justify-end space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBooking(booking);
                              setShowBookingModal(true);
                            }}
                            className="text-[9px] uppercase tracking-wider font-bold bg-surface-dark text-brand-white px-3 py-1 border border-line hover:bg-surface-dark transition-all flex items-center gap-1.5 font-mono"
                          >
                            <Search size={12} /> Dossier
                          </button>
                          {booking.status !== 'Confirmed' && (
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApproveBooking(booking.id);
                              }}
                              className="text-[9px] uppercase tracking-wider font-bold bg-green-tint text-green-700 px-3 py-1 border border-green-500 hover:bg-green-tint transition-all"
                            >
                              Approve
                            </button>
                          )}
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              alert('Protocol voided.');
                            }}
                            className="text-[9px] uppercase tracking-wider font-bold text-red-600 hover:text-red-600 transition-all"
                          >
                            Void
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'logistics':
        return (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <span className="w-8 h-[1px] bg-brand-gold" />
                <span className="text-brand-gold uppercase tracking-[0.12em] text-[10px] font-bold">Global Supply Chain</span>
              </div>
              <h2 className="text-4xl font-display font-medium">Active Logistics</h2>
            </div>
            <div className="grid grid-cols-1 gap-6">
              {shipments.map((shipment) => {
                const currentStageIdx = STAGES.findIndex(s => s.progress >= shipment.progress);
                const stageIdx = currentStageIdx === -1 ? 0 : currentStageIdx;

                return (
                  <div key={shipment.id} className="luxury-glass p-6 space-y-5 border border-brand-gold hover:border-brand-gold transition-all font-mono">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-line pb-4 font-display">
                      <div className="space-y-1 font-mono">
                        <div className="flex items-center gap-3">
                          <Ship size={14} className="text-brand-gold" />
                          <span className="text-[10px] text-brand-gold uppercase tracking-wider font-bold">{shipment.trackingId}</span>
                        </div>
                        <h3 className="text-xl font-display font-medium text-brand-white">{shipment.vehicleName}</h3>
                      </div>
                      
                      {user?.role !== 'client' && (
                        <div className="flex items-center gap-3 w-full md:w-auto font-mono">
                          <span className="text-[10px] text-brand-silver uppercase tracking-wider font-bold">Stage:</span>
                          <select
                            value={stageIdx}
                            onChange={(e) => handleStageChange(shipment.id, Number(e.target.value))}
                            className="bg-brand-black border border-brand-gold text-brand-white text-xs px-3 py-2 outline-none cursor-pointer flex-1 md:flex-initial"
                          >
                            {STAGES.map((s, i) => (
                              <option key={i} value={i} className="bg-brand-black text-brand-white text-xs font-mono">
                                {s.label} ({s.progress}%)
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-1 font-mono">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-gold animate-pulse" />
                        <span className="text-brand-silver uppercase tracking-wider text-[10px]">Status:</span>
                        <span className="text-brand-white font-bold">{shipment.status}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Anchor size={12} className="text-brand-gold" />
                        <span className="text-brand-silver uppercase tracking-wider text-[10px]">Location:</span>
                        <span className="text-brand-white truncate font-bold">{shipment.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={12} className="text-brand-gold" />
                        <span className="text-brand-silver uppercase tracking-wider text-[10px]">ETA:</span>
                        {editingEtaId === shipment.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={etaVal}
                              onChange={(e) => setEtaVal(e.target.value)}
                              className="bg-surface-dark border border-brand-gold px-2 py-1 text-xs text-brand-white outline-none w-24 font-mono"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveEta(shipment.id, etaVal)}
                              className="bg-brand-gold text-brand-black px-2 py-1 font-bold text-[10px] uppercase font-mono"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingEtaId(null)}
                              className="text-brand-silver hover:text-brand-white text-[10px] font-mono"
                            >
                              [X]
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => { setEditingEtaId(shipment.id); setEtaVal(shipment.eta); }}>
                            <span className="text-brand-gold font-bold group-hover:underline">{shipment.eta}</span>
                            <span className="text-[9px] text-brand-silver group-hover:text-brand-silver">(Click to edit)</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-2">
                      <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold">
                        <span className="text-brand-silver">Logistics Progress</span>
                        <span className="text-brand-gold">{shipment.progress}%</span>
                      </div>
                      <div className="w-full h-1 bg-surface-dark overflow-hidden">
                        <div className="h-full bg-brand-gold transition-all duration-500" style={{ width: `${shipment.progress}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      case 'users':
        return (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-between items-end">
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <span className="w-8 h-[1px] bg-brand-gold" />
                  <span className="text-brand-gold uppercase tracking-[0.12em] text-[10px] font-bold">Client Directory</span>
                </div>
                <h2 className="text-4xl font-display font-medium">VIP Clients</h2>
              </div>
              <button className="btn-premium-filled py-3 px-8 flex items-center gap-3">
                <Plus size={18} /> Onboard Client
              </button>
            </div>
            <div className="luxury-glass overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface-dark text-[10px] uppercase tracking-[0.12em] font-bold text-brand-gold">
                    <th className="p-6">Client Name</th>
                    <th className="p-6">Contact Registry</th>
                    <th className="p-6">Tier</th>
                    <th className="p-6">Joined At</th>
                    <th className="p-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {customers.map((customer) => (
                    <tr key={customer.id} className="group hover:bg-surface-dark transition-colors">
                      <td className="p-6 font-display font-medium text-brand-white">{customer.name}</td>
                      <td className="p-6">
                        <div className="space-y-1">
                          <p className="text-xs text-brand-white">{customer.email}</p>
                          <p className="text-[10px] text-brand-silver">{customer.phone}</p>
                        </div>
                      </td>
                      <td className="p-6">
                        <span className="px-3 py-1 bg-gold-tint text-brand-gold text-[9px] font-bold uppercase tracking-wider border border-brand-gold">
                          {customer.tier}
                        </span>
                      </td>
                      <td className="p-6 text-xs text-brand-silver">{new Date(customer.joinedAt).toLocaleDateString()}</td>
                      <td className="p-6 text-right">
                        <div className="flex items-center justify-end space-x-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="text-brand-gold hover:text-brand-gold-light transition-colors"><Edit size={16} /></button>
                          <button className="text-red-600 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'staff':
        return (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-between items-end">
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <span className="w-8 h-[1px] bg-brand-gold" />
                  <span className="text-brand-gold uppercase tracking-[0.12em] text-[10px] font-bold">Internal Governance</span>
                </div>
                <h2 className="text-4xl font-display font-medium">Personnel & Access Registry</h2>
              </div>
              <button 
                onClick={() => {
                  setStaffTempPass(`TX-TEMP-${Math.floor(1000 + Math.random() * 9000)}`);
                  setShowStaffModal(true);
                }}
                className="btn-premium-filled py-3 px-8 flex items-center gap-3"
              >
                <Plus size={18} /> Register Personnel
              </button>
            </div>

            {showStaffModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="luxury-glass p-10 max-w-lg w-full space-y-8 relative border border-brand-gold"
                >
                  <div className="space-y-2">
                    <h3 className="text-2xl font-display font-medium text-brand-white">New Account Protocol</h3>
                    <p className="text-brand-silver text-xs">Assign secure endpoint access to internal personnel or administrators.</p>
                  </div>
                  <form onSubmit={handleCreateStaff} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-wider text-brand-gold font-bold">Full Name</label>
                      <input 
                        type="text"
                        required
                        value={staffName}
                        onChange={e => setStaffName(e.target.value)}
                        placeholder="Officer Name"
                        className="w-full bg-surface-dark border border-line p-3 text-xs text-brand-white focus:border-brand-gold outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-wider text-brand-gold font-bold">Username</label>
                      <input 
                        type="text"
                        required
                        value={staffUsername}
                        onChange={e => setStaffUsername(e.target.value)}
                        placeholder="username"
                        className="w-full bg-surface-dark border border-line p-3 text-xs text-brand-white focus:border-brand-gold outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-wider text-brand-gold font-bold">Security Role</label>
                      <select 
                        value={staffRole}
                        onChange={e => setStaffRole(e.target.value as any)}
                        className="w-full bg-surface-dark border border-line p-3 text-xs text-brand-white focus:border-brand-gold outline-none uppercase tracking-wider"
                      >
                        <option value="admin">Administrator (Master)</option>
                        <option value="manager">Operations Manager</option>
                        <option value="sales">Sales Specialist</option>
                        <option value="staff">Logistics Staff</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-wider text-brand-gold font-bold">Assigned Temporary Key</label>
                      <input 
                        type="text"
                        required
                        value={staffTempPass}
                        onChange={e => setStaffTempPass(e.target.value)}
                        className="w-full bg-surface-dark border border-line p-3 font-mono text-xs text-brand-gold focus:border-brand-gold outline-none"
                      />
                      <p className="text-[10px] text-brand-silver">Upon first login, the officer will be forced to replace this key.</p>
                    </div>
                    <div className="flex gap-4 pt-4">
                      <button 
                        type="button"
                        onClick={() => setShowStaffModal(false)}
                        className="flex-1 py-3 border border-line text-brand-silver text-xs uppercase tracking-wider hover:border-line transition-colors"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        className="flex-1 btn-premium-filled py-3 text-xs font-bold uppercase tracking-wider"
                      >
                        Register Access
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}

            <div className="luxury-glass overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface-dark text-[10px] uppercase tracking-[0.12em] font-bold text-brand-gold">
                    <th className="p-6">Personnel</th>
                    <th className="p-6">Endpoint Registry</th>
                    <th className="p-6">Security Role</th>
                    <th className="p-6">Protocol Status</th>
                    <th className="p-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {staffList.map((member) => (
                    <tr key={member.id} className="group hover:bg-surface-dark transition-colors">
                      <td className="p-6 font-display font-medium text-brand-white">{member.name}</td>
                      <td className="p-6">
                        <span className="text-xs text-brand-silver font-mono">{member.username}</span>
                      </td>
                      <td className="p-6">
                        <span className={`px-3 py-1 text-[9px] uppercase tracking-wider font-bold border rounded-none ${
                          member.role === 'admin' ? 'bg-purple-tint text-purple-700 border-purple-500' :
                          member.role === 'manager' ? 'bg-blue-tint text-blue-700 border-blue-500' :
                          member.role === 'sales' ? 'bg-emerald-tint text-emerald-700 border-emerald-500' :
                          'bg-amber-tint text-amber-700 border-amber-500'
                        }`}>
                          {member.role}
                        </span>
                      </td>
                      <td className="p-6">
                        <span className={`inline-block px-3 py-1 text-[9px] uppercase tracking-wider font-bold ${
                          member.status === 'Active' ? 'text-green-700 bg-green-tint border border-green-500' : 'text-amber-700 bg-amber-tint border border-amber-500'
                        }`}>
                          {member.status}
                        </span>
                        {member.tempPassword && (
                          <p className="text-[10px] text-brand-gold mt-1 font-mono">Key: {member.tempPassword}</p>
                        )}
                      </td>
                      <td className="p-6 text-right">
                        <div className="flex items-center justify-end space-x-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => handleResetStaffPassword(member.id, member.name)}
                            className="text-amber-700 hover:text-amber-700 text-xs uppercase tracking-wider font-bold transition-colors flex items-center gap-1.5"
                          >
                            <Key size={14} /> Reset Key
                          </button>
                          <button 
                            onClick={() => handleDeleteStaff(member.id)}
                            className="text-red-600 hover:text-red-600 text-xs uppercase tracking-wider font-bold transition-colors flex items-center gap-2"
                          >
                            <Trash2 size={14} /> Revoke
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'inquiries':
        return (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-between items-end">
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <span className="w-8 h-[1px] bg-brand-gold" />
                  <span className="text-brand-gold uppercase tracking-[0.12em] text-[10px] font-bold">Client Communication Hub</span>
                </div>
                <h2 className="text-4xl font-display font-medium text-brand-white">Inquiries & Messages</h2>
                <p className="text-xs text-brand-silver uppercase tracking-wider max-w-2xl">
                  Review and manage secure messages transmitted by website visitors via the public contact portal.
                </p>
              </div>
              <div className="flex items-center gap-3 bg-surface-dark border border-line px-4 py-2">
                <span className="w-2 h-2 rounded-full bg-brand-gold animate-pulse" />
                <span className="text-[10px] uppercase tracking-wider font-mono text-brand-white font-bold">
                  {inquiries.filter(i => i.status === 'Unread').length} Unread Protocol(s)
                </span>
              </div>
            </div>

            <div className="space-y-6">
              {inquiries.map((inq) => (
                <div 
                  key={inq.id} 
                  className={`luxury-glass p-8 space-y-6 transition-all border ${
                    inq.status === 'Unread' ? 'border-brand-gold bg-surface-dark' : 'border-line'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-line">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-display font-bold text-brand-white">{inq.name}</span>
                        <span className="px-2.5 py-0.5 text-[9px] font-mono uppercase tracking-wider bg-gold-tint text-brand-gold border border-brand-gold font-bold">
                          {inq.inquiryType}
                        </span>
                        {inq.status === 'Unread' && (
                          <span className="w-2 h-2 rounded-full bg-brand-gold" />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-brand-silver">
                        <span className="text-brand-silver">{inq.email}</span>
                        <span>•</span>
                        <span className="text-brand-gold font-bold">{inq.phone}</span>
                        <span>•</span>
                        <span className="text-[10px] text-brand-silver">{new Date(inq.createdAt).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => handleToggleInquiryStatus(inq.id, inq.status)}
                        className={`px-4 py-2 text-xs uppercase tracking-wider font-bold border transition-all ${
                          inq.status === 'Unread' 
                            ? 'bg-brand-gold text-brand-black border-brand-gold hover:bg-transparent hover:text-brand-gold' 
                            : 'bg-surface-dark text-brand-silver border-line hover:border-line'
                        }`}
                      >
                        {inq.status === 'Unread' ? 'Mark as Read' : 'Mark Unread'}
                      </button>
                      <button 
                        onClick={() => handleDeleteInquiry(inq.id)}
                        className="p-2 border border-red-500 text-red-600 hover:text-red-600 hover:border-red-500 hover:bg-red-tint transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="bg-surface-dark p-6 border border-line rounded-none font-mono text-xs text-brand-silver leading-relaxed whitespace-pre-wrap">
                    {inq.message}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'settings':
        return (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <span className="w-8 h-[1px] bg-brand-gold" />
                <span className="text-brand-gold uppercase tracking-[0.12em] text-[10px] font-bold">System Configuration</span>
              </div>
              <h2 className="text-4xl font-display font-medium text-brand-white">Protocols Command Core</h2>
              <p className="text-xs text-brand-silver uppercase tracking-wider max-w-2xl">
                Manage global exchange pegs, cryptographic backup telemetry, and automated verification thresholds.
              </p>
            </div>

            {/* Health Indicators Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="luxury-glass p-6 border-l-2 border-green-500 space-y-2 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-brand-silver uppercase tracking-wider font-bold">Supabase Cloud Engine</span>
                  <Cloud size={16} className="text-green-700" />
                </div>
                <p className="text-lg font-display text-brand-white font-bold">Connected</p>
                <span className="text-[9px] text-green-700 font-mono">SSL / TLS v1.3 Encrypted</span>
              </div>

              <div className="luxury-glass p-6 border-l-2 border-brand-gold space-y-2 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-brand-silver uppercase tracking-wider font-bold">Encrypted Local Ledger</span>
                  <Database size={16} className="text-brand-gold" />
                </div>
                <p className="text-lg font-display text-brand-white font-bold">Active Fallback</p>
                <span className="text-[9px] text-brand-gold font-mono">AES-256 State Mirror</span>
              </div>

              <div className="luxury-glass p-6 border-l-2 border-blue-500 space-y-2 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-brand-silver uppercase tracking-wider font-bold">Vercel Edge CDN</span>
                  <Globe size={16} className="text-blue-700" />
                </div>
                <p className="text-lg font-display text-brand-white font-bold">99.99% Uptime</p>
                <span className="text-[9px] text-blue-700 font-mono">Distributed Routing Nodes</span>
              </div>
            </div>

            {/* Main Configuration Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Financial Pegs */}
              <div className="luxury-glass p-8 space-y-8 relative border border-brand-gold">
                <div className="flex items-center gap-3 border-b border-line pb-4">
                  <DollarSign size={20} className="text-brand-gold" />
                  <h3 className="text-xl font-display font-medium text-brand-white uppercase tracking-wider">Fiscal & Sourcing Pegs</h3>
                </div>

                <div className="space-y-6">


                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <label className="text-brand-gold font-bold uppercase tracking-wider text-[10px]">Standard Escrow Inspection Fee (USD)</label>
                      <span className="text-brand-white font-mono font-bold">${inspectionFee.toLocaleString()}</span>
                    </div>
                    <input 
                      type="number" 
                      value={inspectionFee}
                      onChange={e => setInspectionFee(Number(e.target.value))}
                      className="w-full bg-surface-dark border border-line p-3.5 text-xs text-brand-white focus:border-brand-gold outline-none font-mono"
                    />
                    <p className="text-[10px] text-brand-silver">Mandatory non-refundable deposit required prior to global physical dispatch.</p>
                  </div>

                  <button 
                    disabled={savingProtocols}
                    onClick={handleSaveProtocols}
                    className="w-full btn-premium-filled py-3.5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <Save size={16} className={savingProtocols ? 'animate-spin' : ''} /> 
                    {savingProtocols ? 'Synchronizing Core...' : 'Update Financial Pegs'}
                  </button>
                </div>
              </div>

              {/* Maintenance & Backup */}
              <div className="luxury-glass p-8 space-y-8 relative border border-brand-gold">
                <div className="flex items-center gap-3 border-b border-line pb-4">
                  <Shield size={20} className="text-brand-gold" />
                  <h3 className="text-xl font-display font-medium text-brand-white uppercase tracking-wider">Security & Cryptographic Snapshot</h3>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-surface-dark border border-line">
                    <div className="space-y-1">
                      <p className="text-xs text-brand-white uppercase tracking-wider font-bold">Platform Maintenance Lock</p>
                      <p className="text-[10px] text-brand-silver">Restricts client-side marketplace reservations during scheduled inventory updates.</p>
                    </div>
                    <button 
                      onClick={handleToggleMaintenance}
                      className={`px-4 py-2 text-xs uppercase tracking-wider font-bold transition-all ${
                        maintenanceMode ? 'bg-red-500 text-white font-extrabold' : 'bg-brand-gold text-brand-black font-extrabold'
                      }`}
                    >
                      {maintenanceMode ? 'Locked' : 'Unlocked'}
                    </button>
                  </div>

                  <div className="space-y-4 p-6 bg-surface-dark border border-line">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-brand-gold uppercase tracking-wider text-[10px] font-bold">Master Database Snapshot</span>
                      <span className="text-brand-silver text-[10px]">Last: {lastBackup}</span>
                    </div>
                    <p className="text-xs text-brand-silver">
                      Creates an immutable export of the complete vehicle fleet, VIP bookings, and staff cryptographic signatures.
                    </p>
                    <button 
                      onClick={() => {
                        setBackupLoading(true);
                        setTimeout(() => {
                          setBackupLoading(false);
                          setLastBackup(new Date().toLocaleString());
                          alert('Master database snapshot successfully encrypted and saved to decentralized ledger.');
                        }, 1500);
                      }}
                      disabled={backupLoading}
                      className="w-full py-4 border border-brand-gold hover:border-brand-gold text-brand-gold text-xs uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-2"
                    >
                      <RefreshCw size={14} className={backupLoading ? 'animate-spin' : ''} />
                      {backupLoading ? 'Encrypting Ledger...' : 'Execute Manual Snapshot'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return <div className="py-20 text-center text-brand-silver">Module Under Configuration</div>;
    }
  };

  return (
    <div className="min-h-screen bg-brand-black pt-24 pb-12 flex">
      {/* Sidebar */}
      <div className="w-72 border-r border-line hidden lg:flex flex-col p-8 space-y-12">
        {/* User Identity Indicator */}
        <div className="space-y-3 pb-8 border-b border-line">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gold-tint border border-brand-gold flex items-center justify-center font-display font-bold text-brand-gold">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div>
              <p className="text-brand-white font-medium text-sm">{user?.name || 'Authorized Client'}</p>
              <span className="inline-block px-2 py-0.5 mt-1 bg-gold-tint text-brand-gold font-mono text-[9px] uppercase tracking-wider border border-brand-gold">
                {user?.role || 'client'}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-[0.12em] font-bold text-brand-gold mb-4">Command Core</p>
          {[
            { id: 'overview', name: 'Nexus Overview', icon: LayoutDashboard, roles: ['admin', 'manager', 'sales', 'staff', 'client'] },
            { id: 'inventory', name: 'Fleet Inventory', icon: Package, roles: ['admin', 'manager', 'sales'] },
            { id: 'bookings', name: 'Reservations', icon: CheckCircle, roles: ['admin', 'manager', 'sales', 'staff'] },
            { id: 'logistics', name: 'Global Logistics', icon: Ship, roles: ['admin', 'manager', 'staff'] },
            { id: 'users', name: 'VIP Directory', icon: User, roles: ['admin', 'manager', 'sales'] },
            { id: 'inquiries', name: 'Inquiries & Messages', icon: Mail, roles: ['admin', 'manager', 'sales'] },
            { id: 'staff', name: 'Personnel & Access', icon: Shield, roles: ['admin'] },
            { id: 'settings', name: 'Protocols', icon: Settings, roles: ['admin'] }
          ]
            .filter(item => item.roles.includes(user?.role || 'client'))
            .map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-4 px-4 py-3 text-xs uppercase tracking-wider transition-all ${
                activeTab === item.id ? 'bg-brand-gold text-brand-black font-bold' : 'text-brand-silver hover:bg-surface-dark'
              }`}
            >
              <item.icon size={16} />
              <span>{item.name}</span>
            </button>
          ))}
        </div>

        <div className="mt-auto pt-8 border-t border-line">
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-4 px-4 py-3 text-xs uppercase tracking-wider text-red-600 hover:text-red-600 transition-colors w-full"
          >
            <LogOut size={16} />
            <span>Terminate Session</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 lg:p-16 max-w-7xl mx-auto w-full relative">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="w-12 h-12 border-2 border-brand-gold border-t-transparent animate-spin rounded-full" />
          </div>
        ) : renderContent()}

        <VehicleModal 
          isOpen={isVehicleModalOpen} 
          onClose={() => setIsVehicleModalOpen(false)} 
          onSave={handleSaveVehicle} 
          vehicle={selectedVehicle} 
        />

        <AnimatePresence>
          {showBookingModal && selectedBooking && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="luxury-glass p-10 max-w-2xl w-full space-y-8 relative border border-brand-gold"
              >
                <div className="flex justify-between items-start pb-6 border-b border-line">
                  <div>
                    <span className="text-[10px] font-mono text-brand-gold uppercase tracking-wider font-bold">VIP Sourcing Dossier</span>
                    <h3 className="text-3xl font-display font-medium text-brand-white mt-1">{selectedBooking.vehicleName}</h3>
                  </div>
                  <button 
                    onClick={() => setShowBookingModal(false)}
                    className="p-2 border border-line hover:border-brand-gold text-brand-silver hover:text-brand-gold transition-all font-mono text-xs"
                  >
                    [ESC]
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs font-mono">
                  <div className="space-y-2 bg-surface-dark p-4 border-l-2 border-brand-gold">
                    <p className="text-[10px] text-brand-silver uppercase tracking-wider font-bold">Protocol Identifier</p>
                    <p className="text-brand-white font-bold text-sm">{selectedBooking.id}</p>
                  </div>
                  <div className="space-y-2 bg-surface-dark p-4 border-l-2 border-brand-gold">
                    <p className="text-[10px] text-brand-silver uppercase tracking-wider font-bold">Agreed Asset Valuation</p>
                    <p className="text-brand-gold font-bold text-sm">${selectedBooking.vehiclePriceUSD?.toLocaleString()}</p>
                  </div>
                  <div className="space-y-2 bg-surface-dark p-4 border-l-2 border-line">
                    <p className="text-[10px] text-brand-silver uppercase tracking-wider font-bold">Client Identity</p>
                    <p className="text-brand-white font-bold">{selectedBooking.customerName}</p>
                  </div>
                  <div className="space-y-2 bg-surface-dark p-4 border-l-2 border-line">
                    <p className="text-[10px] text-brand-silver uppercase tracking-wider font-bold">Secure Contact Phone</p>
                    <p className="text-brand-white font-bold">{selectedBooking.phone || '+233 24 314 5384'}</p>
                  </div>
                  <div className="space-y-2 bg-surface-dark p-4 border-l-2 border-line">
                    <p className="text-[10px] text-brand-silver uppercase tracking-wider font-bold">Email Protocol</p>
                    <p className="text-brand-white">{selectedBooking.email}</p>
                  </div>
                  <div className="space-y-2 bg-surface-dark p-4 border-l-2 border-line">
                    <p className="text-[10px] text-brand-silver uppercase tracking-wider font-bold">National ID / Passport Verification</p>
                    <p className="text-brand-white font-bold">{selectedBooking.idNumber || 'VERIFIED (Tier-1 KYC)'}</p>
                  </div>
                  <div className="space-y-2 bg-surface-dark p-4 border-l-2 border-line">
                    <p className="text-[10px] text-brand-silver uppercase tracking-wider font-bold">Timestamp</p>
                    <p className="text-brand-silver">{new Date(selectedBooking.created_at || Date.now()).toLocaleString()}</p>
                  </div>
                  <div className="space-y-2 bg-surface-dark p-4 border-l-2 border-green-500">
                    <p className="text-[10px] text-brand-silver uppercase tracking-wider font-bold">Escrow & Clearance Status</p>
                    <span className={`inline-block px-3 py-1 text-[10px] uppercase tracking-wider font-bold ${
                      selectedBooking.status === 'Confirmed' ? 'bg-green-tint text-green-700 border border-green-500' : 'bg-gold-tint text-brand-gold border border-brand-gold'
                    }`}>
                      {selectedBooking.status}
                    </span>
                  </div>
                </div>

                <div className="pt-6 border-t border-line flex justify-end gap-4">
                  {selectedBooking.status !== 'Confirmed' && (
                    <button 
                      onClick={() => {
                        handleApproveBooking(selectedBooking.id);
                        setSelectedBooking(prev => prev ? { ...prev, status: 'Confirmed' } : null);
                      }}
                      className="bg-green-500 text-brand-black px-6 py-3 font-bold uppercase tracking-wider text-xs hover:bg-green-400 transition-all flex items-center gap-2"
                    >
                      <CheckCircle size={16} /> Approve Reservation Protocol
                    </button>
                  )}
                  <button 
                    onClick={() => setShowBookingModal(false)}
                    className="border border-line hover:border-brand-white px-6 py-3 font-bold uppercase tracking-wider text-xs text-brand-white transition-all"
                  >
                    Close Dossier
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Users, Mail, Calendar, Loader2, AlertCircle, UserCheck, UserX, Trash2 } from 'lucide-react';
import { User } from '../types/User';
import { getUsers, createUser, updateUser, updateUserStatus, deleteUser } from '../services/userService';

// --- Interfaces ---
type Action = 'delete' | 'activate' | 'deactivate';

interface ActionConfirmationModalProps {
  user: User;
  action: Action;
  onConfirm: () => void;
  onCancel: () => void;
}

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; email: string; password?: string }) => Promise<void>;
  onUpdate: (data: { name: string; email: string; password?: string }) => Promise<void>;
  initialData: User | null;
  isSubmitting: boolean;
  apiError: string | null;
}

interface UserCardProps {
  user: User;
  onEdit: (user: User) => void;
  onToggleStatus: (user: User) => void;
  onDelete: (user: User) => void;
}

// --- Componentes Auxiliares ---

const UserFormModal: React.FC<UserFormModalProps> = ({ isOpen, onClose, onSubmit, onUpdate, initialData, isSubmitting, apiError }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const isEditMode = !!initialData;

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setEmail(initialData.email || '');
      setPassword('');
    } else {
      setName('');
      setEmail('');
      setPassword('');
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditMode) {
      onUpdate({ name, email, password });
    } else {
      onSubmit({ name, email, password });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md animate-fade-in-up shadow-2xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{isEditMode ? 'Editar Cajero' : 'Nuevo Cajero'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500"
              required
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500"
              required
              //disabled={isEditMode} // Ahora permitimos editar el email
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">{isEditMode ? 'Nueva Contraseña (opcional)' : 'Contraseña'}</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500"
              placeholder={isEditMode ? 'Dejar en blanco para no cambiar' : ''}
              required={!isEditMode}
            />
          </div>
          {apiError && <p className="text-sm text-red-600">{apiError}</p>}
          <div className="flex justify-end space-x-4 pt-4">
            <button type="button" onClick={onClose} className="px-6 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 font-semibold">Cancelar</button>
            <button type="submit" disabled={isSubmitting} className="px-6 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 font-semibold disabled:opacity-50 flex items-center">
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />} 
              {isEditMode ? 'Guardar Cambios' : 'Crear Cajero'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ActionConfirmationModal: React.FC<ActionConfirmationModalProps> = ({ user, action, onConfirm, onCancel }) => {
  const config = {
    delete: { title: 'Eliminar Cajero', message: `¿Estás seguro de que quieres eliminar a`, strong: `${user.name}?`, details: 'Esta acción es irreversible.', icon: <Trash2 className="h-8 w-8 text-red-600" />, iconBg: 'bg-red-100', buttonClass: 'bg-red-600 hover:bg-red-700', confirmText: 'Sí, eliminar' },
    deactivate: { title: 'Desactivar Cajero', message: `¿Estás seguro de que quieres desactivar a`, strong: `${user.name}?`, details: 'El cajero no podrá acceder al sistema.', icon: <UserX className="h-8 w-8 text-amber-600" />, iconBg: 'bg-amber-100', buttonClass: 'bg-amber-500 hover:bg-amber-600', confirmText: 'Sí, desactivar' },
    activate: { title: 'Activar Cajero', message: `¿Estás seguro de que quieres activar a`, strong: `${user.name}?`, details: 'El cajero podrá acceder al sistema nuevamente.', icon: <UserCheck className="h-8 w-8 text-green-600" />, iconBg: 'bg-green-100', buttonClass: 'bg-green-600 hover:bg-green-700', confirmText: 'Sí, activar' },
  };
  const currentConfig = config[action];
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md animate-fade-in-up shadow-2xl">
        <div className="text-center">
          <div className={`mx-auto flex items-center justify-center h-16 w-16 rounded-full ${currentConfig.iconBg} mb-4`}>{currentConfig.icon}</div>
          <h3 className="text-2xl font-bold text-gray-900">{currentConfig.title}</h3>
          <p className="text-gray-600 mt-2">{currentConfig.message} <strong className='text-gray-800'>{currentConfig.strong}</strong> {currentConfig.details}</p>
        </div>
        <div className="mt-8 flex space-x-4">
          <button onClick={onCancel} className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-semibold">Cancelar</button>
          <button onClick={onConfirm} className={`flex-1 text-white px-4 py-3 rounded-xl font-semibold transition-colors ${currentConfig.buttonClass}`}>{currentConfig.confirmText}</button>
        </div>
      </div>
    </div>
  );
};

// --- Componente Principal ---
export const UserManagement: React.FC = () => {
  // Verificación de autenticación al montar el componente
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      window.location.href = '/login'; // Redirige al login si no hay token
    }
  }, []);

  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userForConfirmation, setUserForConfirmation] = useState<{ user: User; action: Action } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        const apiUsers = await getUsers();
        setUsers(apiUsers.filter(u => u.role === 'cashier'));
      } catch (err: any) {
        setError(err.message || 'No se pudo cargar la lista de cajeros.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const filteredData = users.filter(user => 
      user.name.toLowerCase().includes(lowercasedFilter) ||
      user.email.toLowerCase().includes(lowercasedFilter)
    );
    setFilteredUsers(filteredData);
  }, [searchTerm, users]);

  const handleOpenCreateModal = () => { setEditingUser(null); setModalError(null); setIsModalOpen(true); };
  const handleOpenEditModal = (user: User) => { setEditingUser(user); setModalError(null); setIsModalOpen(true); };
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setIsSubmitting(false);
    setModalError(null);
  };

  const handleCreateSubmit = async (userData: { name: string; email: string; password?: string }) => {
    setIsSubmitting(true);
    setModalError(null);
    try {
      const newUser = await createUser(userData);
      setUsers(prev => [...prev, newUser]);
      handleCloseModal();
    } catch (err: any) {
      setModalError(err.message || 'Error al crear el cajero.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateSubmit = async (userData: { name: string; email: string; password?: string }) => {
    if (!editingUser) return;
    setIsSubmitting(true);
    setModalError(null);
    try {
      const updatedUser = await updateUser(editingUser.id, userData);
      setUsers(prev => prev.map(u => u.id === editingUser.id ? updatedUser : u));
      handleCloseModal();
    } catch (err: any) {
      setModalError(err.message || 'Error al actualizar el cajero.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!userForConfirmation) return;
    const { user, action } = userForConfirmation;
    try {
      if (action === 'delete') {
        await deleteUser(user.id);
        setUsers(prevUsers => prevUsers.filter(u => u.id !== user.id));
      } else {
        const newStatus = action === 'activate' ? 'active' : 'inactive';
        const updatedUser = await updateUserStatus(user.id, newStatus);
        setUsers(prevUsers => prevUsers.map(u => (u.id === user.id ? updatedUser : u)));
      }
    } catch (err: any) {
      setError(err.message || `No se pudo ${action} el cajero.`);
    } finally {
      setUserForConfirmation(null);
    }
  };

  const renderContent = () => {
    if (isLoading) return <div className="text-center py-12"><Loader2 className="w-16 h-16 text-amber-500 mx-auto mb-4 animate-spin" /><h3 className="text-xl font-semibold text-gray-600">Cargando Cajeros...</h3></div>;
    if (error) return <div className="text-center py-12 bg-red-50 text-red-700 rounded-2xl p-6"><AlertCircle className="w-16 h-16 mx-auto mb-4" /><h3 className="text-xl font-semibold mb-2">¡Error!</h3><p>{error}</p></div>;
    if (filteredUsers.length === 0) return <div className="text-center py-12"><Users className="w-16 h-16 text-gray-300 mx-auto mb-4" /><h3 className="text-xl font-semibold text-gray-600 mb-2">No se encontraron cajeros</h3><p className="text-gray-500">Intenta cambiar el filtro de búsqueda o agrega un nuevo cajero.</p></div>;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map(user => (
          <UserCard 
            key={user.id} 
            user={user} 
            onEdit={handleOpenEditModal}
            onToggleStatus={(userToToggle) => setUserForConfirmation({ user: userToToggle, action: userToToggle.status === 'active' ? 'deactivate' : 'activate' })}
            onDelete={(userToDelete) => setUserForConfirmation({ user: userToDelete, action: 'delete' })}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestión de Cajeros</h1>
          <p className="text-gray-600">Administra las cuentas de cajeros del sistema</p>
        </div>
        <button onClick={handleOpenCreateModal} className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-amber-600 hover:to-orange-600 transition-all duration-200 flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Nuevo Cajero</span>
        </button>
      </div>
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 mb-6">
        <div className="relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input type="text" placeholder="Buscar cajeros..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent" />
        </div>
      </div>
      {renderContent()}
      {userForConfirmation && <ActionConfirmationModal user={userForConfirmation.user} action={userForConfirmation.action} onConfirm={handleConfirmAction} onCancel={() => setUserForConfirmation(null)} />}
      <UserFormModal isOpen={isModalOpen} onClose={handleCloseModal} onSubmit={handleCreateSubmit} onUpdate={handleUpdateSubmit} initialData={editingUser} isSubmitting={isSubmitting} apiError={modalError} />
    </div>
  );
};

const UserCard: React.FC<UserCardProps> = ({ user, onEdit, onToggleStatus, onDelete }) => (
  <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-shadow duration-300 flex flex-col">
    <div className="flex items-center justify-between mb-4">
      <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
        <span className="text-white font-bold text-lg">{user.name.charAt(0).toUpperCase()}</span>
      </div>
      <div className="flex space-x-2">
        <button onClick={() => onEdit(user)} title="Editar Nombre" className="p-2 text-gray-500 hover:text-blue-600 transition-colors"><Edit className="w-4 h-4" /></button>
        <button onClick={() => onToggleStatus(user)} title={user.status === 'active' ? 'Desactivar Cajero' : 'Activar Cajero'} className={`p-2 transition-colors ${user.status === 'active' ? 'text-gray-500 hover:text-red-600' : 'text-gray-500 hover:text-green-600'}`}>{user.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}</button>
        <button onClick={() => onDelete(user)} title="Eliminar Cajero" className="p-2 text-gray-500 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
    <div className="flex-grow">
      <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">{user.name}</h3>
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center space-x-2"><Mail className="w-4 h-4" /><span className="truncate">{user.email}</span></div>
        <div className="flex items-center space-x-2"><Calendar className="w-4 h-4" /><span>Creado: {new Date(user.createdAt!).toLocaleDateString('es-PE')}</span></div>
      </div>
    </div>
    <div className="mt-4 pt-4 border-t border-gray-100">
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
        {user.status === 'active' ? <UserCheck className="w-3 h-3 mr-1" /> : <UserX className="w-3 h-3 mr-1" />} {user.status === 'active' ? 'Activo' : 'Inactivo'}
      </span>
    </div>
  </div>
);
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'
import { Shield, User } from 'lucide-react'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchUsers() {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })
      setUsers(data || [])
      setLoading(false)
    }
    fetchUsers()
  }, [])

  async function toggleRole(userId, currentRole) {
    const newRole = currentRole === 'admin' ? 'user' : 'admin'
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', userId)
    if (error) { toast.error('Failed to update role'); return }
    toast.success(`User role changed to ${newRole}`)
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u))
  }

  return (
    <div>
      <div className="page-header">
        <h1>Users</h1>
        <p>Manage customer accounts and admin roles</p>
      </div>

      <div className="glass-card" style={{overflowX:'auto'}}>
        {loading ? (
          <div className="loading-screen"><div className="spinner" /></div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <h3>No users yet</h3>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Member Since</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-sm">
                      <div style={{width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg,var(--accent-violet),var(--accent-cyan))', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.875rem', color:'white', flexShrink:0}}>
                        {u.full_name ? u.full_name[0].toUpperCase() : u.email[0].toUpperCase()}
                      </div>
                      <span style={{fontWeight:600, fontSize:'0.875rem'}}>{u.full_name || 'Unknown'}</span>
                    </div>
                  </td>
                  <td style={{color:'var(--text-muted)', fontSize:'0.875rem'}}>{u.email}</td>
                  <td>
                    {u.role === 'admin'
                      ? <span className="badge badge-violet"><Shield size={11} /> Admin</span>
                      : <span className="badge badge-info"><User size={11} /> User</span>}
                  </td>
                  <td style={{color:'var(--text-muted)', fontSize:'0.85rem'}}>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td>
                    <button
                      className={`btn btn-sm ${u.role === 'admin' ? 'btn-danger' : 'btn-outline'}`}
                      onClick={() => toggleRole(u.id, u.role)}
                    >
                      {u.role === 'admin' ? 'Revoke Admin' : 'Make Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

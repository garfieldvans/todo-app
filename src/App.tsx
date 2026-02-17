import { useState, useEffect } from 'react'
import './App.css'
import { apiFetch } from './api/fetch'
import { TableComponent } from './snippets/table-component'
import { PopupSmall } from './snippets/popup-small'
import { FormBuilder, type FieldConfig } from './snippets/FormBuilder'
import { colors } from './assets/colors'

interface TodoItem {
  _id: string
  title: string
  description: string
  status: 'pending' | 'completed' | 'in-progress'
  dueDate: string
  priority: 'low' | 'medium' | 'high'
}

interface FormData {
  title: string
  description: string
  status: 'pending' | 'completed' | 'in-progress'
  priority: 'low' | 'medium' | 'high'
  dueDate: string
}

// Field configuration for form - excludes _id
const TODO_FORM_FIELDS: FieldConfig[] = [
  {
    name: 'title',
    label: 'Title',
    type: 'text',
    required: true,
    placeholder: 'Enter task title'
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea',
    required: true,
    placeholder: 'Enter task description'
  },
  {
    name: 'status',
    label: 'Status',
    type: 'select',
    required: true,
    options: [
      { value: 'pending', label: 'Pending' },
      { value: 'in-progress', label: 'In Progress' },
      { value: 'completed', label: 'Completed' }
    ]
  },
  {
    name: 'priority',
    label: 'Priority',
    type: 'select',
    required: true,
    options: [
      { value: 'low', label: 'Low' },
      { value: 'medium', label: 'Medium' },
      { value: 'high', label: 'High' }
    ]
  },
  {
    name: 'dueDate',
    label: 'Due Date',
    type: 'date',
    required: true
  }
]

function App() {
  const [tableData, setTableData] = useState<TodoItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    status: 'pending',
    priority: 'low',
    dueDate: ''
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const response = await apiFetch.get('/todos')
        setTableData(response.data || response || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data')
        console.error('Error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleDelete = async (id: string) => {
    try {
      await apiFetch.delete(`/todos/${id}`)
      const newData = tableData.filter(item => item._id !== id)
      setTableData(newData)
    } catch (err) {
      console.error('Error deleting item:', err)
      alert('Failed to delete item')
    }
  }

  const handleAddTask = async () => {
    if (!formData.title.trim() || !formData.description.trim() || !formData.dueDate) {
      alert('Please fill all fields')
      return
    }

    try {
      const response = await apiFetch.post('/todos', {
        title: formData.title,
        description: formData.description,
        status: formData.status,
        priority: formData.priority,
        dueDate: formData.dueDate
      })

      setTableData([...tableData, response.data || response])
      setFormData({
        title: '',
        description: '',
        status: 'pending',
        priority: 'low',
        dueDate: ''
      })
      setShowAddModal(false)
    } catch (err) {
      console.error('Error adding task:', err)
      alert('Failed to add task')
    }
  }

  const handleFormChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>
  if (error) return <div style={{ padding: '20px', color: 'red' }}>Error: {error}</div>

  return (
    <div style={{ padding: '10px' }}>
      <PopupSmall
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Task"
      >
        <FormBuilder
          fields={TODO_FORM_FIELDS}
          formData={formData}
          onFormChange={handleFormChange}
          onSubmit={handleAddTask}
          onCancel={() => setShowAddModal(false)}
          submitLabel="Add Task"
        />
      </PopupSmall>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: colors.neutral.dark, margin: 0 }}>Todo List</h2>
        <button style={{
          padding: '10px 16px',
          backgroundColor: '#059669',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: 'bold',
        }}
          onClick={() => setShowAddModal(true)}
        >
          + Add New Item
        </button>
      </div>

      <TableComponent
        data={tableData}
        columns={[
          {
            header: 'Title',
            accessor: 'title'
          },
          {
            header: 'Description',
            accessor: 'description'
          },
          {
            header: 'Status',
            accessor: 'status'
          },
          {
            header: 'Due Date',
            accessor: 'dueDate',
            render: (value) => new Date(value).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            })
          },
          {
            header: 'Priority',
            accessor: 'priority'
          }
        ]}
        actions={[
          {
            label: 'Delete',
            key: 'delete',
            bgColor: colors.status.pending,
            hoverColor: colors.priority.high,
            onClick: (row) => {
              if (confirm(`Delete "${row.title}"?`)) {
                handleDelete(row._id)
              }
            }
          }
        ]}
      />
    </div>
  )
}

export default App

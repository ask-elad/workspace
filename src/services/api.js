import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL;

function normalizeRow(row, index) {
  const [name, position, city, id, start_date, salaryStr] = row
  const salary = parseFloat(String(salaryStr).replace(/[$,]/g, '')) || 0
  return {
    id: id || String(index + 1),
    name,
    position,
    city,
    start_date,
    salary,
    department: inferDepartment(position),
  }
}

function inferDepartment(position) {
  if (!position) return 'General'
  const p = position.toLowerCase()
  if (p.includes('engineer') || p.includes('developer') || p.includes('software') || p.includes('technical') || p.includes('architect')) return 'Engineering'
  if (p.includes('marketing') || p.includes('designer')) return 'Marketing'
  if (p.includes('accountant') || p.includes('financial') || p.includes('finance') || p.includes('cfo')) return 'Finance'
  if (p.includes('sales') || p.includes('pre-sales') || p.includes('post-sales')) return 'Sales'
  if (p.includes('support') || p.includes('secretary') || p.includes('office manager')) return 'Operations'
  if (p.includes('director') || p.includes('ceo') || p.includes('coo') || p.includes('cmo') || p.includes('chief') || p.includes('manager') || p.includes('lead')) return 'Leadership'
  if (p.includes('data') || p.includes('coordinator') || p.includes('administrator')) return 'IT'
  return 'General'
}

export async function fetchEmployees() {
  const response = await axios.post(API_URL, {
    username: 'test',
    password: '123456',
  })

  const data = response.data

  if (data?.TABLE_DATA?.data && Array.isArray(data.TABLE_DATA.data)) {
    return data.TABLE_DATA.data.map(normalizeRow)
  }

  if (data?.data && Array.isArray(data.data) && Array.isArray(data.data[0])) {
    return data.data.map(normalizeRow)
  }

  if (Array.isArray(data) && Array.isArray(data[0])) {
    return data.map(normalizeRow)
  }

  if (Array.isArray(data) && typeof data[0] === 'object') {
    return data
  }

  return []
}

'use client'

import { Button } from '@/components/ui/button'
import { Department } from '../../../../../../actions/dashboard/types'

interface DepartmentFilterProps {
  selectedDepartment: Department
  onDepartmentChange: (department: Department) => void
}

const departments = [
  { value: Department.ALL, label: 'All' },
  { value: Department.SEEDS, label: 'Seeds' },
  { value: Department.FERTILIZERS, label: 'Fertilizers' },
  { value: Department.PESTICIDES, label: 'Pesticides' }
]

export function DepartmentFilter({ selectedDepartment, onDepartmentChange }: DepartmentFilterProps) {
  return (
    <div className="flex space-x-2">
      {departments.map((dept) => (
        <Button
          key={dept.value}
          variant={selectedDepartment === dept.value ? 'default' : 'outline'}
          size="sm"
          onClick={() => onDepartmentChange(dept.value)}
          className={`${
            selectedDepartment === dept.value
              ? 'rounded-[10px] opacity-100 bg-gradient-to-tr from-[#008F83] to-[#4BBA5C] text-white'
              : 'bg-white text-black hover:bg-gradient-to-tr from-[#008F83] to-[#4BBA5C] hover:text-white'
          } border border-gray-300`}
        >
          {dept.label}
        </Button>
      ))}
    </div>
  )
}
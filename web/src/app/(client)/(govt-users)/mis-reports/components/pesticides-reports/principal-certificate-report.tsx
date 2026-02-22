"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ReportFilters } from "../common/report-filters"
import { getGroupedMarketingLicenses } from "@/actions/misReports/pesticidesMISReports"
import { Pagination } from "@/components/pagination"

interface PrincipalCertificateData {
  sno: number
  companyName: string
  numberOfDistributors: number
  totalNumberOfProducts: number
}

interface PrincipalCertificateReportProps {
  userRole: "admin" | "super-admin" | "dept-head"
}

export function PrincipalCertificateReport({ userRole }: PrincipalCertificateReportProps) {
  const [data, setData] = useState<PrincipalCertificateData[]>([])
  const [filteredData, setFilteredData] = useState<PrincipalCertificateData[]>([])
  const[isLoading, setLoading]= useState(true)
  const [currentPage, setCurrentPage] = useState(1)
const [rowsPerPage, setRowsPerPage] = useState(10)

const indexOfLastRow = currentPage * rowsPerPage
const indexOfFirstRow = indexOfLastRow - rowsPerPage
const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow)
  const [filters, setFilters] = useState({ search: '' }); 

useEffect(() => {

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await getGroupedMarketingLicenses();
      console.log("Raw result:", result);

      let sno = 1;
const flattened: PrincipalCertificateData[] = Object.entries(result).map(
  ([companyName, lic], index) => ({
    sno: index + 1,
    companyName,
    numberOfDistributors: lic.distributorCount,
    totalNumberOfProducts: lic.productCount,
  })
);


      setData(flattened);
      setFilteredData(flattened);
    } catch (error) {
      console.error("Error fetching license list data:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchData();
}, []);
  const handleFilterChange = (filters: any) => {
    let filtered = data
    if (filters.search && filters.search.length >= 3) {
        filtered = filtered.filter(
            (item) => item.companyName?.toLowerCase().includes(filters.search.toLowerCase())
        );
    }

    setFilteredData(filtered)
  }

  const totals = filteredData.reduce(
    (acc, item) => ({
      numberOfDistributors: acc.numberOfDistributors + item.numberOfDistributors,
      totalNumberOfProducts: acc.totalNumberOfProducts + item.totalNumberOfProducts,
    }),
    { numberOfDistributors: 0, totalNumberOfProducts: 0 },
  )

    const columns = [
    { key: 'sno', label: 'Sl No' },
    { key: 'companyName', label: 'Name of the Company' },
    { key: 'numberOfDistributors', label: 'No of Distributors' },
    { key: 'totalNumberOfProducts', label: 'Total Number of Products' },
  ];

  // Prepare export data
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    companyName: item.companyName,
    numberOfDistributors: item.numberOfDistributors,
    totalNumberOfProducts: item.totalNumberOfProducts,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'Company Search', Value: filters.search || 'None' },
  ];


  return (
    <div>
      <ReportFilters userRole={userRole} onFilterChange={handleFilterChange}  searchText="Search by Company Name"
        data={exportData}
        columns={columns}
        fileName="PrincipalCertificateReport"
        filterMetadata={filterMetadata} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Principal Certificate (Appendix)</span>
            <div className="flex space-x-2 text-sm font-normal">
              <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full">
                {filteredData.length} Companies
              </span>
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                {totals.totalNumberOfProducts} Products
              </span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">S.No</TableHead>
                  <TableHead>Name of the Company</TableHead>
                  <TableHead className="text-center">No of Distributors</TableHead>
                  <TableHead className="text-center">Total Number of Products</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentRows.map((item) => (
                  <TableRow key={item.sno}>
                    <TableCell>{item.sno}</TableCell>
                    <TableCell>{item.companyName}</TableCell>
                    <TableCell className="text-center">{item.numberOfDistributors}</TableCell>
                    <TableCell className="text-center">{item.totalNumberOfProducts}</TableCell>
                  </TableRow>
                ))}
                {filteredData.length > 0 && (
                  <TableRow className="bg-indigo-50 font-semibold">
                    <TableCell colSpan={2} className="text-right">
                      Total:
                    </TableCell>
                    <TableCell className="text-center">{totals.numberOfDistributors}</TableCell>
                    <TableCell className="text-center">{totals.totalNumberOfProducts}</TableCell>
                  </TableRow>
                )}
                {filteredData.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                      No data found matching the selected filters
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
           <Pagination
          totalItems={filteredData.length}
          currentPage={currentPage}
          rowsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={setRowsPerPage}
        />
        </CardContent>
      </Card>
    </div>
  )
}

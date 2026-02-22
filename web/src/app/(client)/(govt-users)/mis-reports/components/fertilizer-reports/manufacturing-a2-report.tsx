'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination } from '@/components/pagination';
import { getManufacturingA2LicensesRecords } from '@/actions/misReports/fertilizersMISReports';
import { getDistrictName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface ManufacturingA2Data {
  sno: number;
  district: string;
  organic: number;
  bio: number;
  micronutrients: number;
  wsComplex: number;
  wsMixture: number;
  biostimulants: number;
  fortified: number;
  others: number;
}

interface ManufacturingA2ReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function ManufacturingA2Report({ userRole }: ManufacturingA2ReportProps) {
  const [data, setData] = useState<ManufacturingA2Data[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = data.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getManufacturingA2LicensesRecords();

        // Map to store aggregates for each district
        const districtAggregates = new Map<string, any>();

        if (Array.isArray(result)) {
          result.forEach((d: any) => {
            // Initialize if not present (though we will use static list primarily)
            if (!districtAggregates.has(d.district)) {
              districtAggregates.set(d.district, {
                organic: 0, bio: 0, micronutrients: 0, wsComplex: 0,
                wsMixture: 0, biostimulants: 0, fortified: 0, others: 0
              });
            }
            const agg = districtAggregates.get(d.district);

            if (d.divisions) {
              d.divisions.forEach((div: any) => {
                if (div.mandals) {
                  div.mandals.forEach((m: any) => {
                    if (m.products) {
                      m.products.forEach((product: any) => {
                        const name = product.productName;
                        const count = product.count || 0;

                        if (name === 'Organic Fertilizers') agg.organic += count;
                        else if (name === 'Bio Fertilizers') agg.bio += count;
                        else if (name === 'Straight Micro Nutrients') agg.micronutrients += count;
                        else if (name === '100% Water-soluble Complex Fertilizers') agg.wsComplex += count;
                        else if (name === '100% Water Soluble Mixture Fertilizers') agg.wsMixture += count;
                        else if (name === 'Bio Stimulants') agg.biostimulants += count;
                        else if (name === 'Fortified Fertilizers') agg.fortified += count;
                        else agg.others += count;
                      });
                    }
                  });
                }
              });
            }
          });
        }

        let sno = 1;
        // Iterate through the STATIC districts list (expected to be 26)
        const transformedData: ManufacturingA2Data[] = districts.map((dist: any) => {
          const agg = districtAggregates.get(dist.code) || {
            organic: 0, bio: 0, micronutrients: 0, wsComplex: 0,
            wsMixture: 0, biostimulants: 0, fortified: 0, others: 0
          };

          return {
            sno: sno++,
            district: dist.code,
            organic: agg.organic,
            bio: agg.bio,
            micronutrients: agg.micronutrients,
            wsComplex: agg.wsComplex,
            wsMixture: agg.wsMixture,
            biostimulants: agg.biostimulants,
            fortified: agg.fortified,
            others: agg.others
          };
        });

        setData(transformedData);
      } catch (error) {
        console.error('Error fetching manufacturing A2 data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);


  const totals = data.reduce(
    (acc, item) => ({
      organic: acc.organic + item.organic,
      bio: acc.bio + item.bio,
      micronutrients: acc.micronutrients + item.micronutrients,
      wsComplex: acc.wsComplex + item.wsComplex,
      wsMixture: acc.wsMixture + item.wsMixture,
      biostimulants: acc.biostimulants + item.biostimulants,
      fortified: acc.fortified + item.fortified,
      others: acc.others + item.others,
    }),
    { organic: 0, bio: 0, micronutrients: 0, wsComplex: 0, wsMixture: 0, biostimulants: 0, fortified: 0, others: 0 }
  );

  const grandTotal = totals.organic + totals.bio + totals.micronutrients + totals.wsComplex + totals.wsMixture + totals.biostimulants + totals.fortified + totals.others;

  return (
    <div>
      {/* <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showMfgFlicenseCategory={true}
        showDistrict={true}
        defaultCategory={defaultCategory}
        data={exportData}
        columns={columns}
        fileName="ManufacturingFReport"
        filterMetadata={filterMetadata}
      /> */}
      <Card>

        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">S.No</TableHead>
                  <TableHead>Name of the District</TableHead>
                  <TableHead className="text-center">Organic Fertilizers</TableHead>
                  <TableHead className="text-center">Biofertilizers</TableHead>
                  <TableHead className="text-center">Straight Micronutrients</TableHead>
                  <TableHead className="text-center">100% WS Complex Fert</TableHead>
                  <TableHead className="text-center">100% WS mixture Fert</TableHead>
                  <TableHead className="text-center">Biostimulants</TableHead>
                  <TableHead className="text-center">Fortified Fertilizers</TableHead>
                  <TableHead className="text-center">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : data.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                      No data found
                    </TableCell>
                  </TableRow>
                ) : (
                  currentRows.map((item) => (
                    <TableRow key={item.district}>
                      <TableCell>{item.sno}</TableCell>
                      <TableCell>{getDistrictName(item.district)}</TableCell>
                      <TableCell className="text-center">{item.organic}</TableCell>
                      <TableCell className="text-center">{item.bio}</TableCell>
                      <TableCell className="text-center">{item.micronutrients}</TableCell>
                      <TableCell className="text-center">{item.wsComplex}</TableCell>
                      <TableCell className="text-center">{item.wsMixture}</TableCell>
                      <TableCell className="text-center">{item.biostimulants}</TableCell>
                      <TableCell className="text-center">{item.fortified}</TableCell>
                      <TableCell className="text-center">{item.others}</TableCell>
                    </TableRow>
                  ))
                )}

              </TableBody>
            </Table>
          </div>
          <Pagination
            totalItems={data.length}
            currentPage={currentPage}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        </CardContent>
      </Card>
    </div>
  );
}
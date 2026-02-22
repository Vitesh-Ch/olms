'use client';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Text } from '@/components/ui/typography';
import Image from 'next/image';
import { findHistoryForLicense } from '../../../../actions/applicant/myLicense';
import { Form } from '@/sharedinterfaces/license/myLicense.interface';
import { useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { getApplicationSnapshotUrl, getDocumentUrl } from '@/actions/license/downloadHistory';
import { FormType, SubCategory, Type } from '@/sharedutilities/enum/type';
import { Department } from '@/sharedutilities/enum/department';
import { Category } from '@/sharedutilities/enum/category';
import { Level } from '@/sharedutilities/enum/level';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { getFileByUrl } from '@/actions/documents/uploadedImage';
import { AlignJustify, ArrowLeft } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  ApplicationFormSearchParams,
  DownloadParams,
} from '@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { FaEllipsisV } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { FaSort, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { useLoading } from '@/hooks/use-loading';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { FormDataTypeForSMS } from '@/sharedinterfaces/seeds/seedsTypes';
import OlmsRemarksModal from '@/components/utils/olmsRemarks';
import { findApplicationByID } from '@/actions/application/application';


const cardHeaderClass = 'flex justify-between w-full relative';
const cardTextClass = 'font-bold text-12px leading-[24px] text-black opacity-100';
const cardContentTextClass = 'grid grid-cols-2';

// Correcting the function signature to accept props
export default function LicenseHistory() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id') ?? '';
  const licenseNumber = searchParams.get('licenseNo') ?? '';
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? '';
  const handleApiError = useApiErrorHandler();
  const router = useRouter();

  const [url, setUrl] = useState('');
  const [licenses, setLicenses] = useState<Form[]>([]);
  const [filteredData, setFilteredData] = useState<Form[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { showLoading, hideLoading } = useLoading();
  const [sortKey, setSortKey] = useState<keyof ApplicationStatus | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [isRemarksOpen, setIsRemarksOpen] = useState(false);
  const [selectedRemark, setSelectedRemark] = useState<{
    remarks: string;
    status?: string;
  } | null>(null);

  const fetchLicenseHistories = async () => {
    if (!accessToken || !id) return;
    try {
      setIsLoading(true);
      showLoading();

      const forms: Form[] = await findHistoryForLicense(id, accessToken);
      setLicenses(forms);
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLicenseHistories();
  }, [id, accessToken]);

  const headerColumn = [
    { key: 'number', label: 'Application ID', getValue: (item: Form) => item.number || '' },
    { key: 'category', label: 'Category', getValue: (item: Form) => `${item.department || 'N/A'} ${item.department === Department.FERTILIZERS ? item.category : item.level || 'N/A'}` },
    { key: 'licenseType', label: 'License Type', getValue: (item: Form) => item.amendmentType || 'N/A' },
    { key: 'status', label: 'Status', getValue: (item: Form) => item.status || 'N/A' },
    { key: 'lastUpdatedDate', label: 'Last Update', getValue: (item: Form) => item.lastUpdatedDate?.toLocaleDateString('en-GB') },
    { key: 'actions', label: 'Actions', getValue: (item: Form) => '' },
  ];

  useEffect(() => {
    let result = licenses;

    // Sorting
    if (sortKey) {
      const column = headerColumn.find((c) => c.key === sortKey);
      if (column) {
        result = [...result].sort((a, b) => {
          const valA = column.getValue(a);
          const valB = column.getValue(b);

          const strA = String(valA).toLowerCase();
          const strB = String(valB).toLowerCase();
          return sortAsc ? strA.localeCompare(strB) : strB.localeCompare(strA);
        });
      }
    }

    console.log('total result', result)
    setFilteredData(result);
    setIsLoading(false);
  }, [licenses, sortKey, sortAsc]);

  const handleDownload = async (params: DownloadParams) => {
    try {
      let fileUrl = '';
      if (params.department === Department.PESTICIDES) {
        fileUrl = await getDocumentUrl(params);
      } else {
        fileUrl = await getApplicationSnapshotUrl(params);
      }
      console.log('response', fileUrl);
      if (!fileUrl) return null;
      const file = await getFileByUrl(fileUrl, accessToken);
      if (!file.base64) return null;
      const pdfBytes = Uint8Array.from(atob(file.base64), (c) => c.charCodeAt(0));
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setUrl(url);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Acknowledgement Form.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleBack = () => {
    router.push('/applicant/my-licence');
  };
  const handleSort = (key: keyof ApplicationStatus) => {
    setSortKey(null);
    setSortAsc(sortKey === key ? !sortAsc : true);
    setSortKey(key);
  };

  const handleRemarks = (form: Form) => {
    if (!(form.status === 'REJECTED' || form.status === 'RETURNED')) {
      console.log('status is not rejected or returned', form.status);
      return;
    }

    // Pass encoded remarks directly to the modal (which handles decoding securely)
    const remarks = form.remarks ?? 'No remarks available';
    console.log('remarks', remarks);

    setSelectedRemark({ remarks: remarks, status: form.status });
    setIsRemarksOpen(true);
  };

  const statusColors: Record<string, string> = {
    REJECTED: 'text-red-500',
    RETURNED: 'text-red-500',
    APPROVED: 'text-green-600',
    PENDING: 'text-yellow-600',
    DEFAULT: 'text-gray-600',
  };

  const handleEdit = (form: Form) => {
    const formString = encodeURIComponent(JSON.stringify(form));
    console.log('form.type', form.type);
    switch (form.type) {
      // -------------------- AMENDMENT --------------------
      case FormType.AMENDMENT:
        switch (form.department) {
          case Department.SEEDS:
            router.push(
              `/applicant/seeds/applicant-form/amendment?applicationId=${form.id}&form=${formString}`
            );
            break;
          case Department.FERTILIZERS:
            router.push(
              `/applicant/fertilizers/amendments?applicationId=${form.id}&form=${formString}`
            );
            break;
          case Department.PESTICIDES:
            if (form.category === Category.MARKETING) {
              router.push(
                `/applicant/pesticides/applicant-form/amendment/marketing?applicationId=${form.id}&form=${formString}`
              );
            } else {
              router.push(
                `/applicant/pesticides/applicant-form/amendment?applicationId=${form.id}&form=${formString}`
              );
            }
            break;

          default:
            console.warn("Unknown department for AMMENDMENT:", form.department);
            break;
        }
        break;
      // -------------------- RENEWAL --------------------
      case FormType.APPLICATION:
        switch (form.department) {
          case Department.SEEDS:
            router.push(
              `/applicant/seeds/applicant-form/renewal?id=${form.id}&licenseId=${form.id}&level=${form.level}&isLegacy=${form.isLegacy}&isChallana=${true}`
            );
            break;
          case Department.PESTICIDES:
            router.push(
              `/applicant/pesticides/applicant-form/renewal?id=${form.id}&licenseId=${form.id}&level=${form.level}&category=${form.category}&subCategory=${form.subCategory}`
            );
            break;
          case Department.FERTILIZERS:
            if (form.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
              router.push(
                `/applicant/fertilizers/renewals/manufacturingFRenewal/${form.id}?isLegacy=${form.isLegacy}`
              );
            } else if (form.subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
              router.push(`/applicant/fertilizers/renewals/manufacturingA2Renewal/${form.id}`);
            } else if (form.category === Category.RETAIL) {
              router.push(`/applicant/fertilizers/renewals/retail/${form.id}`);
            } else if (form.category === Category.WHOLESALE) {
              router.push(`/applicant/fertilizers/renewals/wholesale/${form.id}`);
            }
            break;
          default:
            console.warn("Unknown department for RENEWAL:", form.department);
            break;
        }
        break;
      default:
        console.warn("Unknown form type:", form.type);
        break;
    }
  };

  const handleTracker = (form: Form) => {
    router.push(`/applicant/my-licence/tracker?applicationId=${form.id}&&licenseNo=${form.number}&&isHistoryId=${id}&&isHistoryLicenseNumber=${licenseNumber}`);
  };

  return (
    <div className="container my-10">
      <div className="flex items-center space-x-2">
        <ArrowLeft className="w-6 h-6 cursor-pointer text-[#008F83] hover:text-[#008F83]" onClick={handleBack} />
        <Text className="text-xl font-bold text-[#008F83]">Back</Text>
      </div>
      <Text className="text-l font-bold text-[#0B5F72] ml-3 my-5">
        License No: <span className="font-bold text-[#4BBA5C]">{licenseNumber}</span>
      </Text>

      <div className="overflow-x-auto rounded-lg shadow-md bg-white">
        <Table className="w-full table-auto">
          <TableHeader className="bg-[#008F83] text-white">
            <TableRow>
              {headerColumn.map((col) => (
                <TableHead
                  key={col.key}
                  onClick={() => handleSort(col.key as keyof ApplicationStatus)}
                  className="cursor-pointer p-4 text-sm font-medium whitespace-nowrap"
                >
                  <div className="flex items-center gap-2">
                    {col.label}
                    {col.key !== 'actions' && <FaSort size={14} />}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                  No data found.
                </TableCell>
              </TableRow>
            ) : (
              filteredData.map((item, index) => (
                <TableRow key={index} className="hover:bg-gray-50 cursor-pointer border-b">
                  <TableCell className="py-3 px-4 text-sm">{item.number || 'N/A'}</TableCell>
                  <TableCell className="py-3 px-4 text-sm">
                    {item.department || 'N/A'} ({item.department === Department.FERTILIZERS ? item.category : item.level || 'N/A'})
                  </TableCell>
                  <TableCell className="py-3 px-4 text-sm">{item?.amendmentType || 'N/A'}</TableCell>
                  <TableCell
                    className={`py-3 px-4 text-sm ${statusColors[item.status] || statusColors.DEFAULT}`}
                  >
                    {item?.status || 'N/A'}
                  </TableCell>

                  <TableCell className="py-3 px-4 text-sm">
                    {item.lastUpdatedDate?.toLocaleDateString('en-GB')}
                  </TableCell>
                  <TableCell key={index} className="py-3 px-4 text-sm">
                    <Popover>
                      <PopoverTrigger>
                        <FaEllipsisV className="cursor-pointer" />
                      </PopoverTrigger>
                      <PopoverContent className="w-32">
                        <div className="flex flex-col space-y-2">
                          {(item.status === FormStatus.RETURNED ||
                            item.status === FormStatus.REJECTED) && (
                              <Button
                                variant="ghost"
                                className="justify-start text-red-600"
                                onClick={() => handleRemarks(item)}
                              >
                                Remarks
                              </Button>
                            )}
                          {item.status === FormStatus.RETURNED && (
                            <Button
                              variant="ghost"
                              className="justify-start text-black-600"
                              onClick={() => handleEdit(item)}
                            >
                              Edit
                            </Button>
                          )}
                          {isRemarksOpen && (
                            <OlmsRemarksModal
                              isOpen={isRemarksOpen}
                              onClose={() => setIsRemarksOpen(false)}
                              remarks={selectedRemark}
                            />
                          )}
                          {item.status !== FormStatus.IN_PROGRESS && (
                            <Button
                              variant="ghost"
                              className="justify-start text-black-600"
                              onClick={() => handleTracker(item)}
                            >
                              Tracker
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            className="justify-start"
                            onClick={() => {
                              handleDownload({
                                licenseId: id,
                                applicationId: item.id,
                                level: item.level,
                                status: item.status,
                                subCategory: item.subCategory as SubCategory,
                                department: item.department,
                                category: item.category,
                                formType: item.type,
                                accessToken: accessToken,
                              });
                            }}
                          >
                            Download
                          </Button>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

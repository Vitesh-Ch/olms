// import React, { useEffect } from "react";
// import { UseFormReturn } from "react-hook-form";
// import { Button } from "../ui/button";
// import { RiDeleteBin6Line } from "react-icons/ri";
// import {
//   AlertDialog,
//   AlertDialogTrigger,
//   AlertDialogContent,
//   AlertDialogHeader,
//   AlertDialogFooter,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogTitle,
// } from "@/components/ui/alert-dialog";
// import { useApiErrorHandler } from "../utils/error-handles";

// interface DynamicArrayInputProps {
//   form: UseFormReturn<any> | undefined;
//   name: string;
//   addButton?: React.ReactNode;
//   children: (index: number) => React.ReactNode;
//   onRemove?: (index: number) => void;
//   showAdd?: boolean;
//   disable?: boolean;
//   defaultValue: object;
//   title?: string;
// }

// const DynamicArrayInput: React.FC<DynamicArrayInputProps> = ({
//   form,
//   name,
//   addButton,
//   children,
//   showAdd = false,
//   disable = false,
//   onRemove,
//   defaultValue,
//   title,
// }) => {
//   const handleApiError = useApiErrorHandler();
//   if (!form) {
//     handleApiError("DynamicArrayInput: 'form' prop is undefined");
//     return null;
//   }

//   const { getValues, setValue, watch } = form;
//   const watchedArray = watch(name);

//   useEffect(() => {
//     const existingValues = getValues(name);
//     if (!existingValues || existingValues.length === 0) {
//       setValue(name, [defaultValue]);
//     }
//   }, [defaultValue, name, getValues, setValue]);

//   const handleAdd = () => {
//     const currentArray = getValues(name) || [];
//     const newArray = [...currentArray, defaultValue];
//     setValue(name, newArray);
//   };

//   const handleRemove = (index: number) => {
//     const currentArray = getValues(name) || [];
//     const newArray = currentArray.filter((_: any, i: number) => i !== index);
//     setValue(name, newArray);
//     if (onRemove) onRemove(index);
//   };

//   return (
//     <div>
//       {watchedArray?.map((_: any, index: number) => (
//         <div key={index} className="relative mb-4 rounded-md flex">
//           <div className="relative w-full">
//             <div className="absolute right-0">
//               {watchedArray.length > 1 && (
//                 <AlertDialog>
//                   <AlertDialogTrigger asChild>
//                     <RiDeleteBin6Line className="text-olms-secondary-red text-2xl mt-6 mr-6 cursor-pointer" />
//                   </AlertDialogTrigger>

//                   <AlertDialogContent className="bg-white rounded-2xl shadow-lg p-6">
//                     <AlertDialogHeader>
//                       <AlertDialogTitle className="text-[#0B5F72] font-bold text-xl text-center w-full">
//                         Confirm Deletion
//                       </AlertDialogTitle>
//                     </AlertDialogHeader>

//                     <p className="text-center text-gray-700 font-medium mt-2">
//                       Are you sure you want to delete{" "}
//                       <b>
//                         {title} {index + 1}
//                       </b>
//                       ?
//                     </p>

//                     <AlertDialogFooter className="flex items-center mt-6 px-4">
//                       <AlertDialogCancel
//                         className="text-white px-4 py-2 rounded-lg"
//                         style={{
//                           background:
//                             "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
//                         }}
//                       >
//                         Cancel
//                       </AlertDialogCancel>
//                       <AlertDialogAction
//                         className="border border-red-500 text-red-500 px-4 py-2 rounded-lg"
//                         onClick={() => handleRemove(index)}
//                       >
//                         Delete
//                       </AlertDialogAction>
//                     </AlertDialogFooter>
//                   </AlertDialogContent>
//                 </AlertDialog>
//               )}
//             </div>
//             {children(index)}
//           </div>
//         </div>
//       ))}

//       {!showAdd && (
//         <div className="flex justify-end mt-4">
//           <Button
//             type="button"
//             disabled={disable}
//             onClick={handleAdd}
//             style={{
//               backgroundImage:
//                 "linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)",
//             }}
//             className="text-white py-2 px-4 rounded-md hover:bg-blue-600"
//           >
//             {addButton}
//           </Button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DynamicArrayInput;

import React, { useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Button } from '../ui/button';
import { RiDeleteBin6Line } from 'react-icons/ri';
import {
    AlertDialog,
    AlertDialogTrigger,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogFooter,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useApiErrorHandler } from '../utils/error-handles';

interface DynamicArrayInputProps {
    form: UseFormReturn<any> | undefined;
    name: string;
    addButton?: React.ReactNode;
    children: (index: number) => React.ReactNode;
    onRemove?: (index: number) => void;
    showAdd?: boolean;
    disable?: boolean;
    defaultValue: object;
    title?: string;
    isIcon?: string;
    disabledIndexes?: number[];
    canDeleteFirstItem?: boolean;
}

const DynamicArrayInput: React.FC<DynamicArrayInputProps> = ({
    form,
    name,
    addButton,
    children,
    showAdd = false,
    disable = false,
    onRemove,
    defaultValue,
    title,
    isIcon = '',
    disabledIndexes = [],
    canDeleteFirstItem = false,
}) => {
    const handleApiError = useApiErrorHandler();

    if (!form) {
        handleApiError("DynamicArrayInput: 'form' prop is undefined");
        return null;
    }

    const { getValues, setValue, watch } = form;
    const watchedArray = watch(name);

    // Initialize the field as an array if it's not already
    useEffect(() => {
        const existingValues = getValues(name);
        if (!Array.isArray(existingValues) || existingValues.length === 0) {
            setValue(name, [defaultValue], { shouldValidate: false });
        }
    }, [defaultValue, name, getValues, setValue]);

    const handleAdd = () => {
        const currentArray = getValues(name) || [];
        const newArray = [...currentArray, defaultValue];
        setValue(name, newArray, { shouldValidate: false });
    };
    const handleRemove = (index: number) => {
        const currentArray = getValues(name) || [];
        const newArray = currentArray.filter((_: any, i: number) => i !== index);
        setValue(name, newArray, { shouldValidate: true });
        if (onRemove) onRemove(index);
    };

    return (
        <div>
            {Array.isArray(watchedArray) && watchedArray.length > 0 ? (
                watchedArray.map((_: any, index: number) => (
                    <div key={index} className="relative mb-4 rounded-md flex">
                        <div className="relative w-full">
                            {!disabledIndexes.includes(index) && (canDeleteFirstItem === true ? true : watchedArray.length > 1) && (
                                <div className="absolute right-0 mt-4">
                                    {!isIcon && (
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <RiDeleteBin6Line className="text-olms-secondary-red text-2xl mr-6 cursor-pointer" />
                                            </AlertDialogTrigger>

                                            <AlertDialogContent className="bg-white rounded-2xl shadow-lg p-6">
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle className="text-[#0B5F72] font-bold text-xl text-center w-full">
                                                        Confirm Deletion
                                                    </AlertDialogTitle>
                                                </AlertDialogHeader>

                                                <p className="text-center text-gray-700 font-medium mt-2">
                                                    Are you sure you want to delete{' '}
                                                    <b>
                                                        {title} {index + 1}
                                                    </b>
                                                    ?
                                                </p>
                                                <AlertDialogFooter className="flex items-center mt-6 px-4">
                                                    <AlertDialogCancel
                                                        className="text-white px-4 py-2 rounded-lg"
                                                        style={{
                                                            background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                                                        }}
                                                    >
                                                        Cancel
                                                    </AlertDialogCancel>
                                                    <AlertDialogAction
                                                        className="border border-red-500 text-red-500 px-4 py-2 rounded-lg"
                                                        onClick={() => handleRemove(index)}
                                                    >
                                                        Delete
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    )}
                                </div>
                            )}
                            {children(index)}
                        </div>
                    </div>
                ))
            ) : (
                <p>No {title} entries available.</p> // Optional: Display a message if the array is empty
            )}

            {!showAdd && addButton && (
                <div className="flex justify-end mt-4">
                    <Button
                        type="button"
                        disabled={disable}
                        onClick={handleAdd}
                        style={{
                            backgroundImage: 'linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)',
                        }}
                        className="text-white py-2 px-4 rounded-md hover:bg-blue-600"
                    >
                        {addButton}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default DynamicArrayInput;

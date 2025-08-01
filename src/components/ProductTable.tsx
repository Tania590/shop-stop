import { useState, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { FiChevronDown } from "react-icons/fi";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { OverlayPanel } from "primereact/overlaypanel";
import { OverlayPanel as OverlayPanelType } from "primereact/overlaypanel";
import { fetchProducts } from "../api/api";
import Loading from "./Loading";

const FIELDS = [
  "title",
  "place_of_origin",
  "artist_display",
  "inscriptions",
  "date_start",
  "date_end",
] as const;

type Product = {
  id: string | number;
  [key: string]: any;
};

type FetchResponse = {
  data: Product[];
  pagination: {
    total: number;
  };
};

export default function ProductTable() {
  const op = useRef<OverlayPanelType | null>(null);

  const queryClient = useQueryClient();

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;

  const { isPending, isError, data } = useQuery<FetchResponse>({
    queryKey: ["products", page],
    queryFn: () => fetchProducts({ page, fields: FIELDS }),
  });

  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [numRows, setNumRows] = useState<number | string>(0);

  const [first, setFirst] = useState(0);
  const products = data?.data || [];
  const totalRecords = data?.pagination?.total || 0;

  const handlePageChange = (e: { first: number; page?: number }) => {
    setFirst(e.first);
    if (typeof e.page === "number") {
      setSearchParams({ page: String(e.page + 1) });
    }
  };
  async function handleSubmit() {
    const numProducts = Number(numRows);
    if (numProducts < 1 || numProducts > totalRecords) {
      return;
    }

    if (numProducts <= products.length) {
      setSelectedProducts(products.slice(0, numProducts));
      op.current?.hide();
    } else {
      const productsNeeded = numProducts - products.length;
      const nextPage = page + 1;

      try {
        const fetchedProducts = await queryClient.fetchQuery<FetchResponse>({
          queryKey: ["products", nextPage],
          queryFn: () =>
            fetchProducts({
              page: nextPage,
              fields: FIELDS,
            }),
        });

        const nextPageItems = fetchedProducts.data.slice(0, productsNeeded);
        setSelectedProducts([...products, ...nextPageItems]);
        op.current?.hide();
      } catch (error) {
        console.error("Error fetching additional products", error);
      }
    }
  }

  if (isPending) return <Loading />;
  if (isError) return <span>Error: Error Fetching Data</span>;
  if (!products.length) return <h1>No products found</h1>;

  return (
    <>
      <DataTable
        value={products}
        paginator
        lazy
        totalRecords={totalRecords}
        rows={12}
        rowsPerPageOptions={[5, 10, 25, 50]}
        tableStyle={{ minWidth: "50rem" }}
        selectionMode="checkbox"
        selection={selectedProducts}
        onSelectionChange={(e) => setSelectedProducts(e.value as Product[])}
        first={first}
        onPage={handlePageChange}
        dataKey="id"
      >
        <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />

        {FIELDS.map((field, i) => (
          <Column
            key={field}
            field={field}
            header={
              i === 0 ? (
                <div className="flex items-center gap-1">
                  <FiChevronDown
                    className="cursor-pointer"
                    size={25}
                    onClick={(e) => op.current?.toggle(e)}
                  />
                  <OverlayPanel ref={op}>
                    <div className="flex flex-col gap-2 p-2">
                      <input
                        type="number"
                        placeholder="Select Rows..."
                        defaultValue=""
                        onChange={(e) => setNumRows(e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        className="cursor-pointer rounded-md border border-gray-300 px-4 py-1 text-gray-700 text-sm"
                        onClick={handleSubmit}
                      >
                        Submit
                      </button>
                    </div>
                  </OverlayPanel>
                  <span>{field.charAt(0).toUpperCase() + field.slice(1)}</span>
                </div>
              ) : (
                field
                  .replace(/_/g, " ")
                  .split(" ")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ")
              )
            }
            style={{ width: "25%" }}
          />
        ))}
      </DataTable>
    </>
  );
}

// import { useState, useRef } from "react";
// import { useQuery, useQueryClient } from "@tanstack/react-query";
// import { useSearchParams } from "react-router";
// import { FiChevronDown } from "react-icons/fi";
// import { DataTable } from "primereact/datatable";
// import { Column } from "primereact/column";
// import { OverlayPanel } from "primereact/overlaypanel";
// import { OverlayPanel as OverlayPanelType } from "primereact/overlaypanel";
// import { fetchProducts } from "../api/api";
// import Loading from "./Loading";

// const FIELDS = [
//   "title",
//   "place_of_origin",
//   "artist_display",
//   "inscriptions",
//   "date_start",
//   "date_end",
// ] as const;

// type Product = {
//   id: string | number;
//   [key: string]: any;
// };

// type FetchResponse = {
//   data: Product[];
//   pagination: {
//     total: number;
//   };
// };

// export default function ProductTable() {
//   const op = useRef<OverlayPanelType | null>(null);

//   const queryClient = useQueryClient();

//   const [searchParams, setSearchParams] = useSearchParams();
//   const page = Number(searchParams.get("page")) || 1;

//   const { isPending, isError, data } = useQuery<FetchResponse>({
//     queryKey: ["products", page],
//     queryFn: () => fetchProducts({ page, fields: FIELDS }),
//   });

//   const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
//   const [numRows, setNumRows] = useState<number | string>(0);

//   const [first, setFirst] = useState(0);
//   const products = data?.data || [];
//   const totalRecords = data?.pagination?.total || 0;

//   const handlePageChange = (e: { first: number; page: number }) => {
//     setFirst(e.first);
//     setSearchParams({ page: String(e.page + 1) });
//   };

//   async function handleSubmit(e: React.MouseEvent<HTMLButtonElement>) {
//     const numProducts = Number(numRows);
//     if (numProducts < 1 || numProducts > totalRecords) {
//       return;
//     }

//     if (numProducts <= products.length) {
//       setSelectedProducts(products.slice(0, numProducts));
//       op.current?.hide();
//     } else {
//       const productsNeeded = numProducts - products.length;
//       const nextPage = page + 1;

//       try {
//         const fetchedProducts = await queryClient.fetchQuery<FetchResponse>({
//           queryKey: ["products", nextPage],
//           queryFn: () =>
//             fetchProducts({
//               page: nextPage,
//               fields: FIELDS,
//             }),
//         });

//         const nextPageItems = fetchedProducts.data.slice(0, productsNeeded);
//         setSelectedProducts([...products, ...nextPageItems]);
//         op.current?.hide();
//       } catch (error) {
//         console.error("Error fetching additional products", error);
//       }
//     }
//   }

//   if (isPending) return <Loading />;
//   if (isError) return <span>Error: Error Fetching Data</span>;
//   if (!products.length) return <h1>No products found</h1>;

//   return (
//     <>
//       <DataTable
//         value={products}
//         paginator
//         lazy
//         totalRecords={totalRecords}
//         rows={12}
//         rowsPerPageOptions={[5, 10, 25, 50]}
//         tableStyle={{ minWidth: "50rem" }}
//         selectionMode="checkbox"
//         selection={selectedProducts}
//         onSelectionChange={(e) => setSelectedProducts(e.value as Product[])}
//         first={first}
//         onPage={handlePageChange}
//         dataKey="id"
//       >
//         <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />

//         {FIELDS.map((field, i) => (
//           <Column
//             key={field}
//             field={field}
//             header={
//               i === 0 ? (
//                 <div className="flex items-center gap-1">
//                   <FiChevronDown
//                     className="cursor-pointer"
//                     size={25}
//                     onClick={(e) => op.current?.toggle(e)}
//                   />
//                   <OverlayPanel ref={op}>
//                     <div className="flex flex-col gap-2 p-2">
//                       <input
//                         type="number"
//                         placeholder="Select Rows..."
//                         defaultValue=""
//                         onChange={(e) => setNumRows(e.target.value)}
//                         className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       />
//                       <button
//                         className="cursor-pointer rounded-md border border-gray-300 px-4 py-1 text-gray-700 text-sm"
//                         onClick={handleSubmit}
//                       >
//                         Submit
//                       </button>
//                     </div>
//                   </OverlayPanel>
//                   <span>{field.charAt(0).toUpperCase() + field.slice(1)}</span>
//                 </div>
//               ) : (
//                 field
//                   .replace(/_/g, " ")
//                   .split(" ")
//                   .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//                   .join(" ")
//               )
//             }
//             style={{ width: "25%" }}
//           />
//         ))}
//       </DataTable>
//     </>
//   );
// }

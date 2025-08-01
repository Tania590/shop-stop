import "primereact/resources/themes/lara-light-cyan/theme.css";
import { PrimeReactProvider } from "primereact/api";
import ProductTable from "./components/ProductTable";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

function App() {
  return (
    <PrimeReactProvider>
      <QueryClientProvider client={queryClient}>
        <ProductTable />
      </QueryClientProvider>
    </PrimeReactProvider>
  );
}

export default App;

import React, { useState, useMemo } from 'react';
import { Pill, Beaker, Factory, ChevronRight, Tag, ChevronLeft, ChevronsLeft, ChevronsRight } from 'lucide-react';
import SearchBar from './SearchBar';
import LoadingSpinner from './LoadingSpinner';
import AlertBanner from './AlertBanner';

const PAGE_SIZE_OPTIONS = [9, 18, 36];
const DEFAULT_PAGE_SIZE = 9;

const MedicationTable = ({ medications, loading, error }) => {
  const [search, setSearch] = useState('');
  const [activeForm, setActiveForm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const filtered = useMemo(() => {
    return medications?.filter((m) => {
      const matchesSearch =
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.genericName.toLowerCase().includes(search.toLowerCase()) ||
        m.manufacturer.toLowerCase().includes(search.toLowerCase());
      const matchesForm = activeForm ? m.dosageForm === activeForm : true;
      return matchesSearch && matchesForm;
    }) || [];
  }, [medications, search, activeForm]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(filtered.length / pageSize)), [filtered.length, pageSize]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleFormChange = (form) => {
    setActiveForm((prev) => (prev === form ? '' : form));
    setCurrentPage(1);
  };

  const handlePageSizeChange = (size) => {
    setPageSize(Number(size));
    setCurrentPage(1);
  };

  const goToPage = (page) => {
    setCurrentPage(Math.min(Math.max(1, page), totalPages));
  };

  const startItem = filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, filtered.length);

  if (loading) return <LoadingSpinner size="lg" message="Loading medications..." />;
  if (error) return <AlertBanner type="error" message={error} title="Failed to load medications" />;

  const dosageForms = [...new Set(medications?.map((m) => m.dosageForm) || [])];

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-teal rounded-sm flex items-center justify-center">
            <Pill className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Total Medications</div>
            <div className="text-xl font-display font-semibold text-ink">{medications?.length || 0}</div>
          </div>
        </div>
        <div className="w-full sm:w-auto">
          <SearchBar value={search} onChange={handleSearchChange} placeholder="Search medications..." />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {dosageForms.map((form) => (
          <button
            key={form}
            onClick={() => handleFormChange(form)}
            className={`px-3 py-1.5 border rounded-sm text-xs font-medium transition-colors cursor-pointer ${
              activeForm === form
                ? 'bg-teal text-white border-teal'
                : 'bg-white text-slate border-line hover:border-teal hover:text-teal'
            }`}
          >
            {form}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 card">
          <Pill className="w-12 h-12 text-slate mx-auto mb-3" />
          <div className="text-slate font-medium">No medications found.</div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {paginated.map((m, index) => (
              <div
                key={m.id}
                className="group card p-4 sm:p-5 hover:border-teal-light transition-colors animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 bg-teal rounded-sm flex items-center justify-center text-white flex-shrink-0">
                      <Pill className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-semibold text-ink truncate">{m.name}</div>
                      <div className="text-sm text-slate truncate">{m.genericName}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate group-hover:text-teal transition-colors flex-shrink-0" />
                </div>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center gap-2 text-ink truncate">
                    <Beaker className="w-4 h-4 text-slate flex-shrink-0" />
                    <span className="truncate">{m.dosageForm}</span>
                  </div>
                  <div className="flex items-center gap-2 text-ink truncate">
                    <Factory className="w-4 h-4 text-slate flex-shrink-0" />
                    <span className="truncate">{m.manufacturer}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate">ID: {m.id}</span>
                  <span className="text-xs font-medium text-teal bg-paper px-2 py-1 rounded-sm border border-line flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    {m.dosageForm}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 card p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-slate">
                Showing <span className="font-semibold text-ink">{startItem}</span>–<span className="font-semibold text-ink">{endItem}</span> of <span className="font-semibold text-ink">{filtered.length}</span> medications
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => goToPage(1)}
                  disabled={currentPage === 1}
                  className="p-2 text-slate hover:text-ink hover:bg-paper border border-line rounded-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  title="First page"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 text-slate hover:text-ink hover:bg-paper border border-line rounded-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  title="Previous page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1 px-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`min-w-[2rem] h-8 px-2 text-sm font-medium rounded-sm transition-colors ${
                        page === currentPage
                          ? 'bg-teal text-white'
                          : 'text-slate hover:text-ink hover:bg-paper border border-line'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 text-slate hover:text-ink hover:bg-paper border border-line rounded-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  title="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="p-2 text-slate hover:text-ink hover:bg-paper border border-line rounded-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  title="Last page"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 text-sm text-slate">
                <span>Rows per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => handlePageSizeChange(e.target.value)}
                  className="bg-white border border-line rounded-sm px-2 py-1 text-sm text-ink focus:outline-none focus:border-teal focus:ring-1 focus:ring-teal"
                >
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default MedicationTable;

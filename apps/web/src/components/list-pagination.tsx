import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@repo/ui/components/pagination'
import { useI18n } from '@/lib/i18n'
import { buildPaginationItems } from '@/lib/pagination'

export function ListPagination(props: {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}) {
  const { t } = useI18n()

  if (props.totalPages <= 1) {
    return null
  }

  return (
    <Pagination
      aria-label={t('common.pagination.label')}
      className="mx-0 w-auto justify-end"
    >
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            aria-label={t('common.pagination.previousAria')}
            disabled={props.page === 1}
            onClick={() => props.onPageChange(props.page - 1)}
          >
            {t('common.pagination.previous')}
          </PaginationPrevious>
        </PaginationItem>
        {buildPaginationItems(props.page, props.totalPages).map(
          (value, index) => (
            <PaginationItem
              key={value === 'ellipsis' ? `ellipsis-${index}` : value}
            >
              {value === 'ellipsis' ? (
                <PaginationEllipsis>
                  {t('common.pagination.more')}
                </PaginationEllipsis>
              ) : (
                <PaginationLink
                  aria-label={t(
                    value === props.page
                      ? 'common.pagination.currentPage'
                      : 'common.pagination.page',
                    { page: value },
                  )}
                  isActive={value === props.page}
                  onClick={() => props.onPageChange(value)}
                >
                  {value}
                </PaginationLink>
              )}
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <PaginationNext
            aria-label={t('common.pagination.nextAria')}
            disabled={props.page === props.totalPages}
            onClick={() => props.onPageChange(props.page + 1)}
          >
            {t('common.pagination.next')}
          </PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

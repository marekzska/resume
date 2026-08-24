import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema'
import { z } from 'zod'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, Lock } from 'lucide-react'
import { team, type Member, type MemberStatus } from '@/data/team'
import { cn } from '@/lib/cn'

type Role = 'admin' | 'ops' | 'viewer'

const ROLES: Role[] = ['admin', 'ops', 'viewer']
const STATUSES: MemberStatus[] = ['active', 'invited', 'suspended']

const STATUS_DOT: Record<MemberStatus, string> = {
  active: 'bg-gold',
  invited: 'bg-parchment/50',
  suspended: 'bg-ember',
}

const inputCls =
  'w-full rounded-sm border border-hairline bg-canvas px-3 py-2 font-sans text-small text-parchment ' +
  'placeholder:text-muted/60 focus:border-ember/60 focus:outline-none ' +
  'disabled:cursor-not-allowed disabled:opacity-40'

const columnHelper = createColumnHelper<Member>()

type FormValues = {
  name: string
  email: string
  quota: number
  status: MemberStatus
}

/**
 * The live vignette: a fictional team console on the real production stack
 * (TanStack Table for the grid, React Hook Form + Zod for the edit panel),
 * with field-level permissions driven by the selected role.
 */
export default function AdminConsole() {
  const { t, i18n } = useTranslation()
  const [rows, setRows] = useState<Member[]>(team)
  const [role, setRole] = useState<Role>('admin')
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [selectedId, setSelectedId] = useState<string>(team[0].id)
  const [saved, setSaved] = useState(false)

  const canEditIdentity = role === 'admin'
  const canEditOps = role !== 'viewer'

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().min(2, t('proof.errors.name')),
        email: z.email(t('proof.errors.email')),
        quota: z.coerce
          .number(t('proof.errors.quota'))
          .min(0, t('proof.errors.quota'))
          .max(500, t('proof.errors.quota')),
        status: z.enum(['active', 'invited', 'suspended']),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n.language],
  )

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: t('proof.columns.name'),
        cell: (info) => <span className="text-parchment">{info.getValue()}</span>,
      }),
      columnHelper.accessor('region', { header: t('proof.columns.region') }),
      columnHelper.accessor('quota', {
        header: t('proof.columns.quota'),
        cell: (info) => (
          <span className="font-mono tabular-nums text-parchment">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('status', {
        header: t('proof.columns.status'),
        cell: (info) => (
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className={cn('size-1.5 rounded-full', STATUS_DOT[info.getValue()])} />
            {t(`proof.status.${info.getValue()}`)}
          </span>
        ),
      }),
      columnHelper.accessor('updated', {
        header: t('proof.columns.updated'),
        cell: (info) => <span className="font-mono tabular-nums">{info.getValue()}</span>,
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n.language],
  )

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _columnId, value: string) => {
      const needle = value.trim().toLowerCase()
      if (!needle) return true
      return (
        row.original.name.toLowerCase().includes(needle) ||
        row.original.region.toLowerCase().includes(needle)
      )
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  const selected = rows.find((member) => member.id === selectedId)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: standardSchemaResolver(schema),
    mode: 'onTouched',
    values: selected
      ? { name: selected.name, email: selected.email, quota: selected.quota, status: selected.status }
      : undefined,
  })

  useEffect(() => {
    if (!saved) return
    const timer = setTimeout(() => setSaved(false), 2400)
    return () => clearTimeout(timer)
  }, [saved])

  const onSubmit = (data: FormValues) => {
    if (!selected || !canEditOps) return
    const today = new Date().toISOString().slice(0, 10)
    setRows((current) =>
      current.map((member) =>
        member.id === selected.id
          ? {
              ...member,
              // Identity fields only move for admins, mirroring the field-level gating.
              name: canEditIdentity ? data.name : member.name,
              email: canEditIdentity ? data.email : member.email,
              quota: data.quota,
              status: data.status,
              updated: today,
            }
          : member,
      ),
    )
    setSaved(true)
  }

  return (
    <div className="min-h-[560px] overflow-hidden rounded-md border border-hairline bg-canvas-raised lg:min-h-[520px]">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-hairline px-5 py-4">
        <div className="flex items-baseline gap-4">
          <h3 className="font-mono text-mono-ish uppercase text-parchment">
            {t('proof.console.title')}
          </h3>
          <span className="hidden font-mono text-mono-ish uppercase text-muted sm:inline">
            {t('proof.console.tag')}
          </span>
        </div>
        <label className="flex items-center gap-3 font-mono text-mono-ish uppercase text-muted">
          {t('proof.role.label')}
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as Role)}
            className="rounded-sm border border-hairline bg-canvas px-2 py-1.5 font-sans text-small normal-case text-parchment focus:border-ember/60 focus:outline-none"
          >
            {ROLES.map((value) => (
              <option key={value} value={value}>
                {t(`proof.role.${value}`)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p
        className="flex items-center gap-2 border-b border-hairline px-5 py-2.5 font-sans text-small text-muted"
        aria-live="polite"
      >
        {role === 'viewer' && <Lock aria-hidden className="size-3.5 shrink-0 text-gold" />}
        {t(`proof.roleNote.${role}`)}
      </p>

      {/* grid-cols-1 (minmax(0,1fr)) matters: without it the implicit column
          auto-sizes to the 560px table and clips the whole card on mobile. */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="px-5 py-4">
          <input
            type="search"
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            placeholder={t('proof.search')}
            aria-label={t('proof.search')}
            className={cn(inputCls, 'max-w-xs')}
          />
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse font-sans text-small text-muted">
              <caption className="sr-only">{t('proof.console.title')}</caption>
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      const sortDir = header.column.getIsSorted()
                      return (
                        <th
                          key={header.id}
                          scope="col"
                          aria-sort={
                            sortDir === 'asc'
                              ? 'ascending'
                              : sortDir === 'desc'
                                ? 'descending'
                                : undefined
                          }
                          className="border-b border-hairline pb-2.5 pr-4 text-left"
                        >
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1.5 font-mono text-mono-ish uppercase text-muted transition-colors hover:text-parchment"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {sortDir === 'asc' ? (
                              <ArrowUp aria-hidden className="size-3" />
                            ) : sortDir === 'desc' ? (
                              <ArrowDown aria-hidden className="size-3" />
                            ) : (
                              <ArrowUpDown aria-hidden className="size-3 opacity-40" />
                            )}
                          </button>
                        </th>
                      )
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    tabIndex={0}
                    aria-current={row.original.id === selectedId ? 'true' : undefined}
                    onClick={() => setSelectedId(row.original.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setSelectedId(row.original.id)
                      }
                    }}
                    className={cn(
                      'cursor-pointer border-b border-hairline transition-colors focus:outline-none focus-visible:bg-ember/10',
                      row.original.id === selectedId ? 'bg-ember/10' : 'hover:bg-parchment/[0.03]',
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="py-3 pr-4">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
                {table.getRowModel().rows.length === 0 && (
                  <tr>
                    <td colSpan={columns.length} className="py-6 text-center text-muted">
                      {t('proof.empty')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="border-t border-hairline px-5 py-4 lg:border-l lg:border-t-0">
          <h4 className="font-mono text-mono-ish uppercase text-parchment">{t('proof.edit.title')}</h4>
          {selected ? (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-4">
              <Field label={t('proof.edit.name')} error={errors.name?.message} errorId="demo-name-error">
                <input
                  {...register('name')}
                  disabled={!canEditIdentity}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'demo-name-error' : undefined}
                  className={inputCls}
                />
              </Field>
              <Field label={t('proof.edit.email')} error={errors.email?.message} errorId="demo-email-error">
                <input
                  type="email"
                  {...register('email')}
                  disabled={!canEditIdentity}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'demo-email-error' : undefined}
                  className={inputCls}
                />
              </Field>
              <Field label={t('proof.edit.quota')} error={errors.quota?.message} errorId="demo-quota-error">
                <input
                  type="number"
                  {...register('quota')}
                  disabled={!canEditOps}
                  aria-invalid={!!errors.quota}
                  aria-describedby={errors.quota ? 'demo-quota-error' : undefined}
                  className={inputCls}
                />
              </Field>
              <Field label={t('proof.edit.status')} error={errors.status?.message}>
                <select {...register('status')} disabled={!canEditOps} className={inputCls}>
                  {STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {t(`proof.status.${value}`)}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="flex items-center gap-4 pt-1">
                <button
                  type="submit"
                  disabled={!canEditOps}
                  className={cn(
                    'rounded-sm border border-ember/50 bg-ember/5 px-4 py-2 font-sans text-small font-medium text-parchment',
                    'transition-colors hover:border-ember hover:bg-ember/10',
                    'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-ember/50 disabled:hover:bg-ember/5',
                  )}
                >
                  {t('proof.edit.save')}
                </button>
                <span aria-live="polite" className="font-mono text-mono-ish uppercase text-gold">
                  {saved ? t('proof.edit.saved') : ''}
                </span>
              </div>
            </form>
          ) : (
            <p className="mt-4 font-sans text-small text-muted">{t('proof.edit.select')}</p>
          )}
        </aside>
      </div>
    </div>
  )
}

function Field({
  label,
  error,
  errorId,
  children,
}: {
  label: string
  error?: string
  errorId?: string
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-mono-ish uppercase text-muted">{label}</span>
      {children}
      {error && (
        <span id={errorId} role="alert" className="mt-1.5 block font-sans text-small text-ember">
          {error}
        </span>
      )}
    </label>
  )
}

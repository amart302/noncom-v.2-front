import { Button, Typography } from '@/shared/ui';

export type PrintSheet = {
  title: string;
} & (
  | { kind: 'approved'; text: string }
  | { kind: 'sample'; facts: { label: string; value: string }[] }
);

export const PrintPage = ({
  sheet,
  onPrint,
}: {
  sheet: PrintSheet;
  onPrint: () => void;
}) => (
  <main className="print-sheet">
    {sheet.kind === 'sample' && (
      <>
        <div className="print-sheet__warning">
          <Typography variant="inherit" className="print-sheet__label">
            Демонстрационный черновик
          </Typography>
          <Typography variant="inherit" className="print-sheet__note">
            Шаблон не утверждён для подписания и оформления.
          </Typography>
        </div>
        <Typography
          component="h1"
          variant="inherit"
          className="print-sheet__title"
        >
          {sheet.title}
        </Typography>
        <dl className="print-sheet__facts">
          {sheet.facts.map(({ label, value }) => (
            <div className="print-sheet__fact" key={label}>
              <Typography
                component="dt"
                variant="inherit"
                className="print-sheet__fact-label"
              >
                {label}
              </Typography>
              <Typography
                component="dd"
                variant="inherit"
                className="print-sheet__fact-value"
              >
                {value}
              </Typography>
            </div>
          ))}
        </dl>
        <Typography variant="inherit" className="print-sheet__note">
          Здесь будет текст утверждённого шаблона.
        </Typography>
      </>
    )}
    {sheet.kind === 'approved' && (
      <Typography variant="inherit" className="print-sheet__body">
        {sheet.text}
      </Typography>
    )}
    <Button className="print-sheet__button" onClick={onPrint}>
      <Typography
        component="span"
        variant="inherit"
        className="print-sheet__label"
      >
        Печать
      </Typography>
    </Button>
  </main>
);

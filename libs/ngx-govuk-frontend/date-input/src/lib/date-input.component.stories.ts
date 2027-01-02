import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Meta, StoryObj } from '@storybook/angular';
import { GovUKFieldsetComponent } from 'ngx-govuk-frontend/fieldset';
import { DateInputParts } from './date-input-validation';
import { GovUKDateInputComponent } from './date-input.component';

const meta: Meta<GovUKDateInputComponent> = {
  title: 'Forms/GovUKDateInputComponent',
  component: GovUKDateInputComponent,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<GovUKDateInputComponent>;

const moduleMetadata = {
  imports: [
    ReactiveFormsModule,
    GovUKFieldsetComponent,
    GovUKDateInputComponent,
  ],
};

/** A date input in a fieldset with `role="group"`, whose legend names the group. */
export const Primary: Story = {
  render: () => ({
    props: {
      control: new FormControl<DateInputParts | null>(
        null,
        Validators.required,
      ),
    },
    template: `
      <ngx-govuk-fieldset
        legend="When was your passport issued?"
        hint="For example, 27 3 2007"
        role="group"
      >
        <ngx-govuk-date-input
          [formControl]="control"
          inputId="passport-issued"
        />
      </ngx-govuk-fieldset>
    `,
    moduleMetadata,
  }),
};

/** A day and month with no year: the year field shows the error. */
export const MissingYear: Story = {
  render: () => {
    const control = new FormControl<DateInputParts | null>({
      day: '27',
      month: '3',
      year: '',
    });
    control.markAsTouched();
    return {
      props: { control },
      template: `
        <ngx-govuk-fieldset
          legend="When was your passport issued?"
          hint="For example, 27 3 2007"
          errorMessage="The date your passport was issued must include a year"
          role="group"
        >
          <ngx-govuk-date-input
            [formControl]="control"
            inputId="passport-issued"
          />
        </ngx-govuk-fieldset>
      `,
      moduleMetadata,
    };
  },
};

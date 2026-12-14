import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TableDirective } from '../index';

/** Puts the selectorless base directive in a template; the provider lets a query for the base class find it. */
@Directive({
  selector: '[libTable]',
  providers: [{ provide: TableDirective, useExisting: TestTableDirective }],
})
class TestTableDirective extends TableDirective {}

@Component({
  imports: [TestTableDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <table libTable #captioned caption="Dates and amounts"></table>
    <table libTable #plain></table>
  `,
})
class HostComponent {
  captioned = viewChild.required('captioned', { read: TableDirective });
  plain = viewChild.required('plain', { read: TableDirective });
}

describe('TableDirective', () => {
  function host() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('reads the caption', () => {
    expect(host().captioned().caption()).toBe('Dates and amounts');
  });

  it('has no caption by default', () => {
    expect(host().plain().caption()).toBeUndefined();
  });
});

import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '@app/testing/testing';
import { environment } from '@environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MyProfileEditPersonalInfoModalComponent } from './my-profile-edit-personal-info-modal.component';

describe('MyProfileEditPersonalInfoModalComponent', () => {
  let component: MyProfileEditPersonalInfoModalComponent;
  let fixture: ComponentFixture<MyProfileEditPersonalInfoModalComponent>;
  let server: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MyProfileEditPersonalInfoModalComponent],
      providers: [...testProviders],
    });
    fixture = TestBed.createComponent(MyProfileEditPersonalInfoModalComponent);
    component = fixture.componentInstance;
    server = TestBed.inject(HttpTestingController);
    component.personalInfo = {
      id: 9,
      user_name: 'maria',
      name: 'María',
      email: 'maria@example.test',
      status: 1,
    } as any;
    fixture.detectChanges();
    component.editPersonalInfoForm.setValue({
      user_name: 'Ana',
      last_name: 'Prueba',
      email: 'maria@example.test',
      phone: '555',
      address: 'Calle 1',
    });
  });

  it('saves the affiliate, never the administrator with the same number', () => {
    component.onSaveEditInfoValues();

    server.expectNone(`${environment.apis.accountService}/user/9`);
    const saved = server.expectOne(
      request =>
        request.method === 'PUT' &&
        request.url.toLowerCase() ===
          `${environment.apis.accountService}/userAffiliateInfo/9`.toLowerCase(),
    );
    expect(saved.request.body).toEqual({
      id: 9,
      name: 'Ana',
      last_name: 'Prueba',
      email: 'maria@example.test',
      phone: '555',
      address: 'Calle 1',
    });
  });

  it('shows the changes only once they are saved', () => {
    spyOn(TestBed.inject(NgbModal), 'dismissAll');
    component.onSaveEditInfoValues();
    expect(component.personalInfo.name).toBe('María');

    server
      .expectOne(request => request.method === 'PUT')
      .flush({ success: true, data: { id: 9 } });

    expect(component.personalInfo.name).toBe('Ana');
    expect(component.personalInfo.user_name).toBe('maria');
  });
});

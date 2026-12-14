import {AfterContentChecked, AfterViewChecked, Component, OnInit} from '@angular/core';
import {Content} from '../../model/content';
import {ContentDisplayService} from '../../service/content-display.service';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
    selector: 'app-policy-subpage',
    templateUrl: './policy-subpage.component.html',
    styleUrls: ['./policy-subpage.component.css'],
    imports: [RouterLink, TranslatePipe]
})
export class PolicySubpageComponent implements OnInit, AfterViewChecked, AfterContentChecked {

  private height = 0;

  public content: Content;
  darkMode;

  constructor(private readonly contentDisplayService: ContentDisplayService,
              private readonly translate: TranslateService,
              private readonly activeRoute: ActivatedRoute) {
  }

  ngOnInit() {
    this.updateDarkMode()
    const observer = new MutationObserver(() => this.updateDarkMode());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    this.activeRoute.url.subscribe(urlElements => {
      const contentName = urlElements.at(-1).path;
      this.onResize();
      this.getContent(contentName);
    });
  }

  ngAfterContentChecked() {
    this.onResize();
  }

  ngAfterViewChecked() {
    this.onResize();
  }

  getContent(contentName: string): void {
    this.contentDisplayService.getContent(contentName).subscribe(content => this.content = content);
  }

  onResize() {
    // TODO rewrite this component not to use 'document' - use css instead
    this.height = document.getElementById('global-footer').offsetHeight;
    document.getElementById('welcome-container').style.marginBottom = `${this.height * 9 / 10 + 5}px`;
  }
  updateDarkMode() {
    this.darkMode = document.querySelector('html').classList.contains('dark-mode');
  }

}

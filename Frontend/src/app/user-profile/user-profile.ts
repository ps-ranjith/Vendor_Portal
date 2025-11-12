import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { VendorService } from '../services/vendor.service';

// Interface matching your API response structure
interface VendorProfileData {
  LIFNR: string;    // Vendor ID
  NAME1: string;    // Vendor Name
  LAND1: string;    // Country
  ORT01: string;    // City
  PSTLZ: string;    // Postal Code
  REGIO: string;    // Region
  STRAS: string;    // Street Address
  KTOKK: string;    // Account Group
}

interface VendorProfileResponse {
  status: string;
  message: string;
  data: VendorProfileData;
}

@Component({
  selector: 'app-vendor-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-profile.html',
  styleUrls: ['./user-profile.css']
})
export class VendorProfileComponent implements OnInit {
  vendorProfile: VendorProfileData | null = null;
  loading: boolean = true;
  error: string | null = null;
  animationState: 'loading' | 'loaded' | 'error' = 'loading';

  constructor(
    private vendorService: VendorService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadVendorProfile();
  }

  loadVendorProfile(): void {
    this.loading = true;
    this.animationState = 'loading';
    this.error = null;
    
    this.vendorService.getVendorProfile().subscribe({
      
      next: (response: any) => {
        console.log('Vendor profile response:', response);
        
        if (response.status === 'S' && response.data) {
          this.vendorProfile = response.data;
          this.animationState = 'loaded';
        } else {
          this.error = response.message || 'Invalid response format';
          this.animationState = 'error';
        }
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error fetching vendor profile:', err);
        
        // Handle different error scenarios
        if (err.status === 401) {
          this.error = 'Unauthorized. Please log in again.';
          // Optionally redirect to login
          this.router.navigate(['/login']);
        } else if (err.status === 500) {
          this.error = 'Server error. Please try again later.';
        } else if (err.status === 0) {
          this.error = 'Unable to connect to server. Please check your connection.';
        } else {
          this.error = err.error?.message || 'Failed to load vendor profile';
        }
        
        this.animationState = 'error';
        this.loading = false;
      }
    });
  }

  // ... rest of your methods remain the same
  getInitials(): string {
    if (!this.vendorProfile?.NAME1) return 'V';
    
    const words = this.vendorProfile.NAME1.trim().split(' ');
    if (words.length > 1) {
      return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
    }
    return this.vendorProfile.NAME1.charAt(0).toUpperCase();
  }

  getFullName(): string {
    return this.vendorProfile?.NAME1 || '';
  }

  getVendorId(): string {
    return this.vendorProfile?.LIFNR || '';
  }

  getAccountGroup(): string {
    return this.vendorProfile?.KTOKK || '';
  }

  getAddress(): string {
    if (!this.vendorProfile) return '';
    
    const addressParts = [
      this.vendorProfile.STRAS,
      this.vendorProfile.ORT01,
      this.vendorProfile.REGIO,
      this.vendorProfile.PSTLZ,
      this.vendorProfile.LAND1
    ].filter(part => part && part.trim());
    
    return addressParts.join(', ');
  }

  getFormattedAddress(): { street: string; cityDetails: string } {
    if (!this.vendorProfile) return { street: '', cityDetails: '' };
    
    const street = this.vendorProfile.STRAS || '';
    const cityParts = [
      this.vendorProfile.ORT01,
      this.vendorProfile.REGIO,
      this.vendorProfile.PSTLZ,
      this.vendorProfile.LAND1
    ].filter(part => part && part.trim());
    
    return {
      street,
      cityDetails: cityParts.join(', ')
    };
  }

  getCountryName(): string {
    const countryMap: { [key: string]: string } = {
      'IN': 'India',
      'US': 'United States',
      'DE': 'Germany',
      'GB': 'United Kingdom',
      // Add more country codes as needed
    };
    
    return countryMap[this.vendorProfile?.LAND1 || ''] || this.vendorProfile?.LAND1 || '';
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  retry(): void {
    this.loadVendorProfile();
  }

  refreshProfile(): void {
    this.loadVendorProfile();
  }

  hasCompleteAddress(): boolean {
    return !!(this.vendorProfile?.STRAS && this.vendorProfile?.ORT01);
  }

  getFormattedVendorId(): string {
    const vendorId = this.vendorProfile?.LIFNR;
    if (!vendorId) return '';
    
    return vendorId.replace(/^0+/, '') || vendorId;
  }
}
